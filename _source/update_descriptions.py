"""Run with Python 3 and the GitHub CLI. Dry run by default. Does not change repository names or links."""
import argparse
import json
import subprocess

CHANGES = [
    [
        "zenik-ai",
        "Portfolio website source for ZENIK.AI. Healthcare AI and data engineering for African health systems.",
        "Amos Mwaura’s data science and applied AI portfolio. Explore interactive demos, reproducible analysis, data pipelines and model evaluations across business and health."
    ],
    [
        "enterprise-document-intelligence-rag",
        "Local document intelligence with source citations, OCR and an independently verified retrieval benchmark.",
        "Document retrieval with cited answers, OCR and reproducible evaluation. Includes a live US archive demo and an experimental Kenyan research workspace."
    ],
    [
        "hospital-readmission",
        "30-day hospital readmission risk predictor for chronic disease patients with SHAP explainability. Scikit-learn and XGBoost.",
        "Evaluate hospital readmission predictions on historical records. Explore threshold choices, missed readmissions and false alerts."
    ],
    [
        "kenya-health-datalake",
        "End-to-end ETL pipeline for Kenya county health data orchestrated with Apache Airflow. Includes county risk classification dashboard.",
        "Kenya facility register data pipeline covering 12,394 entries across 47 counties, with ownership filters, facility code checks and grouped exports."
    ],
    [
        "realtime-health-dashboard",
        "Live-streaming patient vitals dashboard simulating real-time data from 10 Kenya county hospitals with critical condition alerts. Plotly Dash.",
        "Interactive replay of 291 historical vaccination reports from Kenya, with reporting gaps, cumulative doses and people vaccinated."
    ],
    [
        "model-monitoring",
        "Data drift detection for Kenya malaria prediction model across seasonal shifts and outbreak events using Evidently AI.",
        "Model drift and prediction error across 366 days of bicycle rentals, with a seasonal baseline and monthly comparisons."
    ],
    [
        "kenya-health-analytics",
        "Multi-tab Streamlit dashboard covering disease burden, epidemic trends, and health system capacity across all 47 Kenyan counties 2015 to 2024.",
        "Explore water and sanitation indicators for Kenya’s 47 counties, compare service measures and download county briefs."
    ],
    [
        "art-survival-analysis-kenya",
        "Retrospective cohort study of ART virological failure in Nairobi. Kaplan-Meier survival analysis and Cox PH regression. Python.",
        "Event-free survival in the historical ACTG 175 trial. Explore the composite endpoint, Kaplan–Meier estimates and uncertainty."
    ],
    [
        "hypertension-risk-factors-kenya",
        "Case-control study identifying hypertension risk factors in Kenyan adults. Logistic regression, ORs, PAF estimation. Python.",
        "Reported hypertension diagnoses and medication use among Kenyans aged 15–49, with county comparisons and small-sample limitations."
    ],
    [
        "malaria-incidence-kenya",
        "Ecological panel study of malaria incidence across 47 Kenyan counties 2017 to 2022. Poisson GLM with IRRs. Python.",
        "National malaria incidence estimates for Kenya. Compare fitted trends with a previous-year baseline across ten historical predictions."
    ],
    [
        "tb-anaemia-prevalence-kenya",
        "Cross-sectional prevalence study of TB and anaemia in Kenyan adults. Dual logistic regression, HIV stratification. Python.",
        "Explore trends in Kenya’s TB and anaemia indicators from 2000, with explicit denominators and missing estimates."
    ],
    [
        "hiv-oral-microbiome-16s",
        "16S rRNA oral microbiome profiling in HIV-positive and HIV-negative Kenyan adults. Alpha/beta diversity, differential abundance. Python.",
        "Compare study designs and participant groups across four publications on HIV and oral health, distinguishing people, visits and specimens."
    ],
    [
        "geospatial-disease-burden",
        "Choropleth dashboard mapping malaria, cholera, dengue, and measles across Kenya’s 47 counties with Moran’s I spatial clustering. GeoPandas and Folium.",
        "Map reported high blood pressure diagnoses across Kenya’s 47 counties and compare spatial patterns by sex and neighbourhood definition."
    ],
    [
        "study-design-agent",
        "Multi-agent LangGraph system that generates a complete epidemiological study protocol from a research question. GPT-4o powered.",
        "Draft epidemiological study protocols from research questions and review design choices, assumptions and sample-size calculations."
    ]
]


def read(name):
    raw = subprocess.check_output(["gh", "api", "--hostname", "github.com", "repos/Mwauramos/" + name])
    data = json.loads(raw)
    if data["full_name"] != "Mwauramos/" + name:
        raise RuntimeError("Redirected repository " + name)
    return data["description"]


def run(apply, lookup=read):
    for name, previous, proposed in CHANGES:
        current = lookup(name)
        if current == proposed:
            print("Already updated", name)
        elif current != previous:
            print("Skipped due to newer description", name)
        elif not apply:
            print(name, proposed)
        else:
            subprocess.run(["gh", "repo", "edit", "github.com/Mwauramos/" + name,
                            "--description", proposed], check=True)
            if lookup(name) != proposed:
                raise RuntimeError("Could not verify " + name)
            print("Verified", name)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true")
    run(parser.parse_args().apply)
