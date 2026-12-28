// npm install --no-save lz-string@1.4.4
const fs=require('fs'),lz=require(process.env.LZ_MODULE||'lz-string')
const files=['app.R','analysis.R','counties.csv','edges.csv'].map(name=>({name,content:fs.readFileSync(name,'utf8')}))
const raw=JSON.stringify(files),code=lz.compressToEncodedURIComponent(raw)
if(lz.decompressFromEncodedURIComponent(code)!==raw)throw Error('App round trip failed')
const out='../../projects/weekend-study/'
const url='https://shinylive.io/r/app/#code='+code
const template=fs.readFileSync('study.html','utf8')
const html=template.replace('APP_URL',url).replace('STUDY_DATA',fs.readFileSync('local.csv','utf8').trim())
fs.writeFileSync(out+'index.html',html)
for(const f of ['local.csv','global.csv','report.html'])fs.copyFileSync(f,out+f)
