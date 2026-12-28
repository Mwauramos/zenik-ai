d <- read.csv("counties.csv", stringsAsFactors=FALSE)
edges <- read.csv("edges.csv", stringsAsFactors=FALSE)
stopifnot(nrow(d)==47, !anyDuplicated(d$county), sum(d$entries)==12394,
          sum(d$weekend)==3744, all(d$weekend>=0 & d$weekend<=d$entries),
          all(d$entries>0), nrow(edges)==122, sum(edges$dim==1)==113)
weights <- function(point=FALSE){
  e <- edges[point | edges$dim==1, ]
  W <- matrix(0,nrow(d),nrow(d),dimnames=list(d$county,d$county))
  W[cbind(e$first,e$second)] <- 1
  W <- W+t(W)
  stopifnot(all(diag(W)==0), max(W)==1, sum(W)==2*nrow(e), min(rowSums(W))>0)
  W/rowSums(W)
}
rate <- d$weekend/d$entries
moran <- function(x,W){
  z <- x-mean(x)
  sum(z*(W%*%z))/sum(z^2)
}
run_study <- function(B=9999L){
  set.seed(20261228)
  perms <- replicate(B,sample.int(nrow(d)))
  compare <- function(x,W,label){
    obs <- moran(x,W)
    v <- apply(perms,2,function(i)moran(x[i],W))
    data.frame(analysis=label,I=obs,p=(1+sum(v>=obs))/(B+1),null_mean=mean(v),
               low=unname(quantile(v,.025)),high=unname(quantile(v,.975)))
  }
  W <- weights()
  model <- glm(cbind(weekend,entries-weekend)~I(ministry/entries),data=d,family=quasibinomial())
  results <- rbind(compare(rate,W,"Shared border"),compare(rate,weights(TRUE),"Border or point"),
                   compare(residuals(model,type="pearson"),W,"Ownership residuals"))
  z <- as.numeric(scale(rate))
  lag <- drop(W%*%z)
  local <- z*lag
  p <- sapply(seq_along(z),function(i){
    k <- sum(W[i,]>0)
    others <- z[-i]
    sim <- replicate(B,z[i]*mean(sample(others,k)))
    centre <- -z[i]^2/length(others)
    (1+sum(abs(sim-centre)>=abs(local[i]-centre)))/(B+1)
  })
  by_county <- data.frame(county=d$county,rate,neighbour=drop(W%*%rate),
                          degree=rowSums(W>0),local_I=local,p,q=p.adjust(p,"BH"))
  write.csv(results,"global.csv",row.names=FALSE)
  write.csv(by_county,"local.csv",row.names=FALSE)
  print(results)
  print(sum(by_county$q<.05))
}
if (sys.nframe()==0) run_study()
