"""Build county-level display rasters and atomically refresh an aggregate PostGIS table."""
from pathlib import Path
from tempfile import TemporaryDirectory
import argparse, hashlib, json, os, shutil
import geopandas as gpd
import numpy as np
import rasterio as rio
from rasterio.features import rasterize
from rasterio.transform import from_origin

ROOT=Path(__file__).resolve().parents[3]
SOURCE=ROOT/'projects/kenya-facilities/counties.geojson'
def load(path=SOURCE):
    df=gpd.read_file(path).sort_values('county').reset_index(drop=True)
    if (len(df)!=47 or df.county.nunique()!=47 or df.crs.to_epsg()!=4326 or
        not df.is_valid.all() or df.is_empty.any() or df.entries.sum()!=12394 or
        df.weekend.sum()!=3744 or not df.entries.gt(0).all() or
        not df.weekend.between(0,df.entries).all()):
        raise ValueError('Unexpected registry or geometry')
    df['rate']=100*df.weekend/df.entries
    return df

def export(df,dest):
    # Equal-area display only. A pixel carries its county's register share.
    polygons=df.to_crs(6933)
    x0,y0,x1,y1=polygons.total_bounds
    step=1000
    w,h=np.ceil([(x1-x0)/step,(y1-y0)/step]).astype(int)
    tr=from_origin(x0,y1,step,step)
    ids=rasterize(((geom,i+1) for i,geom in enumerate(polygons.geometry)),
                  out_shape=(h,w),transform=tr,dtype='uint8',fill=0)
    if set(np.unique(ids))!=set(range(48)):
        raise ValueError('Missing counties or outside mask')
    values=np.r_[-9999,df.rate.to_numpy()].astype('float32')[ids]
    dest=Path(dest)
    dest.parent.mkdir(parents=True,exist_ok=True)
    with TemporaryDirectory(dir=dest.parent) as tmp:
        src=Path(tmp)/'stage.tif'
        with rio.open(src,'w',driver='GTiff',width=w,height=h,count=1,crs='EPSG:6933',
                      transform=tr,dtype='float32',nodata=-9999) as ds:
            ds.write(values,1)
            ds.set_band_description(1,'May 2020 county weekend flags (% of entries)')
            ds.update_tags(scope='County aggregate repeated per cell. No site locations or access estimates.')
        cog=Path(tmp)/'county.tif'
        from rasterio.shutil import copy
        copy(src,cog,driver='COG',compress='DEFLATE',blocksize=256,resampling='NEAREST')
        with rio.open(cog) as ds:
            if ds.tags(ns='IMAGE_STRUCTURE').get('LAYOUT')!='COG' or not np.array_equal(ds.read(1),values):
                raise ValueError('Invalid raster round trip')
            if not np.array_equal(ds.read_masks(1)>0,ids>0):
                raise ValueError('NoData mask changed')
        os.replace(cog,dest)
    return {'counties':len(df),'crs':6933,'metres':step,'width':int(w),'height':int(h),
            'source_sha256':hashlib.sha256(SOURCE.read_bytes()).hexdigest(),
            'cog_sha256':hashlib.sha256(dest.read_bytes()).hexdigest()}

def publish(df):
    import psycopg
    with psycopg.connect(os.environ['DATABASE_URL']) as conn:
        conn.execute("SELECT pg_advisory_xact_lock(20200547)")
        conn.execute("""CREATE TABLE IF NOT EXISTS public.kenya_register_2020 (
            county text PRIMARY KEY, entries integer NOT NULL CHECK(entries>0),
            weekend integer NOT NULL CHECK(weekend BETWEEN 0 AND entries),
            geom geometry(MultiPolygon,4326) NOT NULL CHECK(ST_IsValid(geom) AND NOT ST_IsEmpty(geom)))""")
        conn.execute("CREATE TEMP TABLE stage (LIKE public.kenya_register_2020 INCLUDING ALL) ON COMMIT DROP")
        with conn.cursor() as cur:
            cur.executemany("INSERT INTO stage VALUES (%s,%s,%s,ST_Multi(ST_SetSRID(ST_GeomFromWKB(%s),4326)))",
                            [(r.county,r.entries,r.weekend,r.geometry.wkb) for r in df.itertuples()])
        if conn.execute("SELECT count(*),sum(entries),sum(weekend) FROM stage").fetchone()!=(47,12394,3744):
            raise ValueError('Refuse partial refresh')
        conn.execute("""INSERT INTO public.kenya_register_2020 AS t SELECT * FROM stage
                        ON CONFLICT(county) DO UPDATE SET entries=excluded.entries,weekend=excluded.weekend,geom=excluded.geom
                        WHERE (t.entries,t.weekend) IS DISTINCT FROM (excluded.entries,excluded.weekend)
                        OR NOT ST_Equals(t.geom,excluded.geom)""")
        if conn.execute("SELECT count(*) FROM public.kenya_register_2020").fetchone()!=(47,):
            raise ValueError('Unexpected target rows')
        conn.execute("CREATE INDEX IF NOT EXISTS kenya_register_2020_gix ON public.kenya_register_2020 USING gist(geom)")
        conn.execute("""CREATE OR REPLACE VIEW public.kenya_weekend_rates AS
                     SELECT county, entries, weekend, 100.0*weekend/entries AS percent_weekend,
                     ST_Area(geom::geography)/1000000 AS approximate_km2 FROM public.kenya_register_2020""")
        result=conn.execute("SELECT county,percent_weekend,approximate_km2 FROM public.kenya_weekend_rates").fetchall()
        if any(abs(float(v)-df.set_index('county').loc[c,'rate'])>1e-7 or area<=0 for c,v,area in result):
            raise ValueError('Rate or area mismatch')
if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--postgis',action='store_true')
    p.add_argument('--output',default='county-weekend.tif')
    args=p.parse_args()
    frame=load()
    result=export(frame,args.output)
    if args.postgis:
        publish(frame)
    print(json.dumps(result,indent=2))
