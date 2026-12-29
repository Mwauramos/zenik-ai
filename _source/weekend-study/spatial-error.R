# Gaussian spatial error model on empirical county logits, with one vote per county.
source("analysis.R")
y <- log((d$weekend+.5)/(d$entries-d$weekend+.5))
X <- cbind(intercept=1,ownership=(d$ministry/d$entries-mean(d$ministry/d$entries))*10)
fit_error <- function(W) {
  n <- length(y)
  profile <- function(lambda) {
    A <- diag(n)-lambda*W
    fit <- lm.fit(A%*%X,drop(A%*%y))
    sigma2 <- sum(fit$residuals^2)/n
    as.numeric(determinant(A,logarithm=TRUE)$modulus) - n/2*(log(2*pi*sigma2)+1)
  }
  best <- optimize(profile,c(-.98,.98),maximum=TRUE,tol=1e-9)
  summarize <- function(lambda,k,method) {
    A <- diag(n)-lambda*W
    fit <- lm.fit(A%*%X,drop(A%*%y))
    ll <- profile(lambda)
    data.frame(method,lambda,slope=unname(fit$coefficients[2]),logLik=ll,
               AICc=2*k-2*ll+2*k*(k+1)/(n-k-1),
               innovation_I=moran(fit$residuals,W))
  }
  stopifnot(best$objective>=profile(0)-1e-7,abs(best$maximum)<.979)
  rbind(summarize(0,3,"OLS"),summarize(best$maximum,4,"Spatial error"))
}
out <- rbind(data.frame(graph="Border",fit_error(weights())),
             data.frame(graph="Border and point",fit_error(weights(TRUE))))
stopifnot(all(is.finite(as.matrix(out[,3:7]))),nrow(out)==4,
          abs(out$slope[1]-coef(lm(y~X[,2]))[2])<1e-8)
print(out,digits=8)
if (sys.nframe()==0) write.csv(out,"spatial-model.csv",row.names=FALSE)
