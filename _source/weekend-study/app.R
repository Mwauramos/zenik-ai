library(shiny)
source("analysis.R",local=TRUE)
# Share one coordinate system between base graphics and Shiny's hit test.
plot_data <- function(x, y) {
  stopifnot(length(x) == nrow(d), length(y) == nrow(d))
  data.frame(x=100*x, y=100*y, county=d$county)
}
ui <- fluidPage(
  tags$head(tags$style(HTML("
  body{background:#f6f5fb;color:#212343;font:16px/1.6 Arial,sans-serif}
  .container-fluid{max-width:1140px;padding:24px}
  h1,h2,h3{font-family:Georgia,serif;font-weight:normal}
  h1{font-size:clamp(29px,4vw,47px);margin:12px 0}
  .labeltop{color:#6244bb;font:bold 13px monospace;letter-spacing:2px}
  .sheet{background:white;border:1px solid #dad8e6;padding:20px;margin-top:16px;border-radius:10px}
  .verdict{font:25px/1.45 Georgia,serif;color:#4e379b;margin:15px 0}
  .aside{font-size:14px;color:#53536a}
  .shiny-plot-output{background:white;border-radius:6px}
  .sheet{min-width:0;overflow-x:auto}
  input[type=radio]{accent-color:#6244bb}
  @media(max-width:650px){.container-fluid{padding:14px}.sheet{padding:12px}.verdict{font-size:21px}}
  @media(prefers-color-scheme:dark){
   body{background:#161625;color:#f2f0ff}
   .sheet,.form-control{background:#23233a;color:#f2f0ff;border-color:#535371}
   .aside{color:#cbcbe2}.labeltop,.verdict,a,a:hover{color:#c7b8ff}
   .table-striped>tbody>tr:nth-of-type(odd){background:#30304c}
   .table>tbody>tr>td,.table>thead>tr>th{border-color:#535371}
  }
  "))),
  div(class="labeltop","KENYA  /  COUNTY STUDY     01"),
  h1("Do neighbouring counties report similar hours?"),
  p("Choose a county to highlight it and its neighbours. Each point represents one county in the May 2020 facility register."),
  fluidRow(column(4,div(class="sheet",
    selectInput("county","Focus county",d$county,"Mombasa",selectize=FALSE),
    radioButtons("rule","Count as neighbours",choices=c("Shared border"="edge","Border or point"="all")),
    selectInput("indicator","Registry field",choices=c("Open weekends"="weekend","Open all day"="allday"),selectize=FALSE),
    div(class="verdict",textOutput("headline")),textOutput("near"),
    tags$hr(),div(class="aside","Dashed lines show the unweighted county mean. Orange marks your county and violet marks its neighbours. This is historical reporting, not a service directory."))),
    column(8,div(class="sheet",h3("County share vs neighbour mean"),
      plotOutput("scatter",height="370px",click="pick"),textOutput("global")))),
  div(class="sheet",h3("Neighbour comparison"),tableOutput("neighbours")),
  p(class="aside","Source: Kenya Ministry of Health, Kenya Master Health Facility List, 2020 (openAFRICA). Adjacency derived from geoBoundaries. ",
    a("Read the methods",href="https://mwauramos.github.io/zenik-ai/projects/weekend-study/#methods",target="_blank")))
server <- function(input,output,session){
  current <- reactive({
    req(input$county,input$rule,input$indicator)
    W <- weights(input$rule=="all")
    x <- d[[input$indicator]]/d$entries
    i <- match(input$county,d$county)
    y <- drop(W%*%x)
    list(x=x,y=y,points=plot_data(x,y),i=i,nb=which(W[i,]>0),score=moran(x,W))
  })
  output$headline <- renderText({a<-current();sprintf("%s %.1f%%",input$county,100*a$x[a$i])})
  output$near <- renderText({a<-current();sprintf("Mean of %d neighbours %.1f%%",length(a$nb),100*a$y[a$i])})
  output$global <- renderText({sprintf("Global Moran’s I = %.3f across 47 counties. Click a point to focus on it.",current()$score)})
  observeEvent(input$pick,{
    a<-current()
    hit<-nearPoints(a$points,input$pick,xvar="x",yvar="y",maxpoints=1)
    if(nrow(hit))updateSelectInput(session,"county",selected=hit$county[1])
  })
  output$scatter <- renderPlot({
    a<-current();x<-a$points$x;y<-a$points$y
    par(bg="white",mar=c(4.5,4.4,1,1),fg="#434261",col.axis="#434261")
    upper <- max(60,10*ceiling(max(x,y)/10))
    plot(x,y,type="n",xlab="County (%)",ylab="Neighbour mean (%)",xlim=c(0,upper),ylim=c(0,upper))
    abline(h=mean(x),v=mean(x),col="#afaec5",lty=2)
    abline(lm(y~x),col="#514295",lwd=2)
    points(x,y,pch=21,col="white",bg="#999eb9",cex=1.5)
    points(x[a$nb],y[a$nb],pch=21,col="white",bg="#6638b7",cex=1.9)
    points(x[a$i],y[a$i],pch=21,bg="#ea6636",col="white",cex=2.3)
    text(x[a$i],y[a$i],input$county,pos=if(x[a$i]>upper/2)2 else 4,cex=.9)
  },res=96)
  output$neighbours <- renderTable({
    a<-current();j<-c(a$i,a$nb)
    data.frame(County=d$county[j],Entries=d$entries[j],Flagged=d[[input$indicator]][j],Share=sprintf("%.1f%%",100*a$x[j]))
  },striped=TRUE)
}
shinyApp(ui,server)
