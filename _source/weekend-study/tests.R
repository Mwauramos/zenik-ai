source("app.R")
stopifnot(abs(moran(rate,weights())-.24291583075)<1e-8,
          abs(moran(rate,weights(TRUE))-.23988762609)<1e-8,
          all(abs(rowSums(weights())-1)<1e-12))
testServer(server,{
 session$setInputs(county="Mombasa",rule="edge",indicator="weekend")
 stopifnot(grepl("50.3%",output$headline),length(current()$nb)==2)
 session$setInputs(county="Nairobi",rule="all",indicator="allday")
 stopifnot(grepl("23.7%",output$headline),length(current()$nb)>0)
})

# Changing either control must update all plotted and selectable coordinates.
testServer(server,{
  for (rule in c("edge","all")) for (field in c("weekend","allday")) {
    session$setInputs(county="Mombasa", rule=rule, indicator=field)
    pts <- current()$points
    expected <- 100*d[[field]]/d$entries
    stopifnot(nrow(pts)==47, identical(pts$county,d$county),
      max(abs(pts$x-expected)) < 1e-10,
      max(abs(pts$y-drop(weights(rule=="all")%*%expected))) < 1e-10)
    i <- match("Mombasa", pts$county)
    click <- list(x=pts$x[i], y=pts$y[i],
                  coords_img=list(x=pts$x[i]*10,y=600-pts$y[i]*10),
                  domain=list(left=0,right=60,bottom=0,top=60),
                  range=list(left=0,right=600,bottom=600,top=0),
                  mapping=list(x="x",y="y"), log=list(x=NULL,y=NULL),
                  img_css_ratio=list(x=1,y=1))
    hit <- nearPoints(pts, click, xvar="x", yvar="y", maxpoints=1)
    stopifnot(nrow(hit)==1,hit$county[1]=="Mombasa")
  }
})
