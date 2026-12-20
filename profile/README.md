# Amit Shenoy

> *Mission: Solve as many puzzles as possible.*

Computational biologist working between bench biology, structural biophysics, and machine learning. B.S. in Bioengineering, Northeastern (Dec 2025); now in a thesis-track M.S. in Bioengineering there (expected December 2027).

**Boston, MA** • [ashenoycompany@gmail.com](mailto:ashenoycompany@gmail.com) • [LinkedIn](https://linkedin.com/in/itsamit) • [Website](https://amit-sh.vercel.app)

---

## Experience

| Where | When | What | Public examples |
|---|---|---|---|
| **Broad Institute (Iqbal Lab)** | Jun 2026 – Present | AI agents for rare-disease target identification, and checks on whether their claims hold up. | [g2p-rag](https://github.com/xX-its-amit-Xx/g2p-rag), [BE3D pull requests](https://github.com/broadinstitute/BE3D/pulls?q=is%3Apr+author%3AxX-its-amit-Xx) |
| **Gyori Lab, Northeastern** | Sep 2026 – Present | Thesis: which kind of knowledge-graph evidence helps find new uses for existing drugs. | [cell-kg](https://github.com/xX-its-amit-Xx/cell-kg) |
| **UCB Biosciences** | Jan 2025 – Dec 2025 | Multimodal drug-discovery data, artifact detection, compound prioritization. | none public |
| **COMBINE Lab, Northeastern** | May 2023 – Dec 2025 | Reproducible cluster pipelines for molecular docking and dynamics. | none public |
| **Arbor Biotechnologies** | Jan 2024 – Jun 2024 | Designed experiments for AAV (adeno-associated virus) production; productivity up more than 250%. | none public |

*Linked examples are my own public side work or proposed open-source changes, not lab results.*

## 📏 Evals

Does a score mean what it claims? Small, runnable checks that find where a benchmark number stops telling the truth.

- **[abstention-eval-check](https://github.com/xX-its-amit-Xx/abstention-eval-check)**: a system allowed to say "I don't know" can report almost any accuracy it likes. Which number should you ask for instead?
- **[conformal-coverage-check](https://github.com/xX-its-amit-Xx/conformal-coverage-check)**: a 90% prediction interval falls to 79% coverage on unfamiliar chemistry, on all 10 seeds. Fixing it makes the intervals 50% wider.
- **[solubility-split-check](https://github.com/xX-its-amit-Xx/solubility-split-check)**: how much of a solubility model's test score survives on ring skeletons never seen in training.
- **[mockcheck](https://github.com/xX-its-amit-Xx/mockcheck)**: a benchmark of microbe classifiers on public mock communities. Also: [live dashboard](https://mockcheck.pages.dev).
- **[be3d-vetting](https://github.com/xX-its-amit-Xx/be3d-vetting)**: an independent check of the Broad's BE3D base-editor screen tool on public screens.
- **[bio-rag-eval](https://github.com/xX-its-amit-Xx/bio-rag-eval)**: catches failures generic checks miss, such as real sources cited for claims they do not support.
- **[Name That LLM](https://name-that-llm.ashenoy000.workers.dev)**: an interactive page on telling language models apart.

**Private work in progress:** *Tango evals* (testing whether a rare-disease research agent's answers hold up); *Gyori Lab thesis benchmark* (a fair test of what kind of knowledge-graph evidence helps drug repurposing).

## 🧬 Evols

What evolution has already tested, read as data: coevolving residues, mutation effects, the range of forms life has built.

- **[ProteinLM-Bench](https://github.com/xX-its-amit-Xx/ProteinLM-Bench)**: benchmarking protein language models on what amino-acid substitutions do.
- **[mfDCA_methods_reproduction](https://github.com/xX-its-amit-Xx/mfDCA_methods_reproduction)**: reproducing direct-coupling analysis, which finds residues that evolve together and so are likely in contact.
- **[morpholib (merged pull request)](https://github.com/fractastical/morpholib/pull/332)**: contribution to an open toolkit on biological form: making a proof-completeness claim checkable.

**Private work in progress:** *Tango hypothesis-harness engineering* (tooling that keeps an AI agent's biological hypotheses tied to evidence); *Darth Genome* (AI-driven research on the non-coding genome, using evolution as evidence); *Possibility Atlas* (an academic collaboration on machine learning from genomes to biological form).

## ⚡ Hackathons and blind challenges

Short, hard deadlines, and in the blind challenges an answer nobody has seen.

- **[re:Agent](https://github.com/xX-its-amit-Xx/re-Agent_AI_Scientist_Structural_Biology)**: an agent scaffold that designs a machine-learning pipeline from a challenge brief and shows its reasoning.
- **[Delphi (ScienceClaw Hack @ MIT)](https://delphibio.org)**: claims from the biology literature, traced to sources and tested. Also: [code](https://github.com/xX-its-amit-Xx/delphi).
- **[OpenADMET PXR, structure track](https://github.com/xX-its-amit-Xx/OpenADMET-pxr-structure)**: blind prediction of how ligands sit in the pregnane X receptor, a drug-clearance sensor.
- **[OpenADMET PXR, activity track](https://github.com/xX-its-amit-Xx/OpenADMET-pxr-challenge)**: solo entry predicting how strongly compounds activate the same receptor.
- **[OpenADMET CYP structure](https://github.com/xX-its-amit-Xx/openadmet-cyp-structure)**: blind pose prediction for a drug-metabolising enzyme, negative results included. Also: [molab notebook](https://github.com/xX-its-amit-Xx/cyp-quantum-fingerprints).
- **[KnowledgeIsPower](https://github.com/xX-its-amit-Xx/KnowledgeIsPower)**: does knowing which proteins form complexes help fill gaps in single-cell proteomics? Tests preregistered, failures kept.
- **[Baylor structural-variant hackathon](https://doi.org/10.37044/osf.io/z6pmg_v1)**: co-author on the hackathon preprint.

**Also:** *AI in Education (Sundai, Dec 2026)* (built Zaha, an education tool, with a team. No public code yet).

## 🌱 Open-source science

Sending changes back to the tools other people use. Status as of 17 Dec 2026.

- **[DeepChem pull request](https://github.com/deepchem/deepchem/pull/5054)**: a benchmark utility for small datasets (open, not yet merged).
- **[DeepChem-AI](https://github.com/xX-its-amit-Xx/DeepChem-AI)**: my DeepChem fork that tries out accepting AI-written contributions after model review.
- **[BE3D pull requests](https://github.com/broadinstitute/BE3D/pulls?q=is%3Apr+author%3AxX-its-amit-Xx)**: fixes and features for base-editor screen analysis (open).
- **[bilayers pull requests](https://github.com/bilayer-containers/bilayers/pulls?q=is%3Apr+author%3AxX-its-amit-Xx)**: portability fixes and docs for a bioimage tool framework.
- **[Biology Atlas](https://biology-atlas-ddm.pages.dev)**: a free atlas of the layers of biology and how each is measured.

## 💊 Drug discovery and omics tools

Pipelines and quality control.

- **[BayesBio](https://github.com/xX-its-amit-Xx/BayesBio)**: Bayesian parameter inference from noisy experimental data.
- **[scRNA-flow](https://github.com/xX-its-amit-Xx/scRNA-flow)**: single-cell RNA sequencing pipeline.
- **[ATAC-QC](https://github.com/xX-its-amit-Xx/ATAC-QC)**: quality control for chromatin-accessibility sequencing.
- **[OmicsQC](https://github.com/xX-its-amit-Xx/OmicsQC)**: quality control for sequencing data.

## 🎮 Outside the lab

Games and small-business websites.

- **[OrbitSwap](https://just-another-studios.itch.io/orbitswap-demo)**: a gravity-puzzle game by Just Another Studios; play the demo in your browser.
- **[Route 9 Web Co](https://route-9-web-co.vercel.app)**: websites for local businesses.

## In the news

- **[Bridging Biology and Technology: Computational Bioengineering Creating Results](https://bioe.northeastern.edu/news/bridging-biology-and-technology-computational-bioengineering-creating-results/)**, Northeastern University, Department of Bioengineering, October 30, 2026. A student profile of my path from a childhood interest in the brain to computational bioengineering: two co-ops (Arbor Biotechnologies and UCB), simulation research on lung lectins at the COMBINE Lab, and sustainability leadership on campus.
- **[Northeastern installs solar panels on Snell Library's roof](https://huntnewsnu.com/77422/campus/snells-solar-panels-northeastern-takes-next-step-on-path-to-a-sustainable-campus/)**, The Huntington News, April 22, 2024. Campus news story on Snell Library's new rooftop solar panels. I'm quoted as a third-year bioengineering major and co-chair of the Student Sustainability Committee, on bringing Roxbury community feedback into Northeastern's climate justice plan and getting students outside the sustainability clubs involved.
- **[Sustainability Literacy, What We Know](https://pref.northeastern.edu/sustainability-literacy-what-we-know/)**, Northeastern Planning, Real Estate & Facilities (PREF), date not shown on the page. A write-up of a Student Sustainability Committee meeting on the first Sustainability Literacy and Cultural Assessment survey from the Climate Justice and Sustainability Hub. I'm quoted, as the committee's co-president, on using the survey data to target outreach to students.

---

## What I'm interested in

My emerging research thesis: **knowledge graphs are the right substrate for integrating multi-omics**. Clinical, molecular, phenomic, metabolomic, pathway, and simulation data each carry the experimental context that produced them. AI agents traversing those graphs can surface connections that no single human can hold in their head, which matters most in domains like immunology, where heterogeneity, tissue context, and patient variability make the problem combinatorial.

If you're working on anything in that direction, I'd love to hear from you.

## Conference presentations

- AAAS Annual Meeting 2025
- MBN Biophysics Conference 2024
- RISE Research Expo, Northeastern (2024, 2025)
- Source Fair, Northeastern

## Tech stack

**Python** (pandas, numpy, scipy, scikit-learn, Scanpy, AnnData, PyTorch) • **R** • **SQL** • **Bash/SLURM** • **C++** • **Kotlin** • Docker • Conda • Jupyter • Cursor • Claude Code • Schrödinger Maestro/Glide/Prime • RDKit • Benchling

---

*"The interesting questions in biology live in the gaps between disciplines."*
