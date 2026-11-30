import { useState, useEffect } from 'react';
import { ArrowRight, Hexagon } from 'react-bootstrap-icons';
import restApiCall from '../../components/RestAPI';
import { PageTitleSimple, TableOfContent } from '../../components/Common';
import Href from '../../components/Href';
import Container from "./components/Container";


function Documentation() {
    // const [externalSourceData, setExternalSourceData] = useState([])
    const [documentationOPData, setDocumentationOPData] = useState({})

    const project_name = process.env.PROJECT_NAME;

    const all_mt = <Hexagon className='color_hl element_icon_close' title='All'/>;
    const gene = <Hexagon className='color_gene element_icon_close' title='Gene'/>;
    const transcript = <Hexagon className='color_transcript element_icon_close'title='Transcript'/>;
    const protein = <Hexagon className='color_protein element_icon_close' title="Protein"/>;
    const metabolite = <Hexagon className='color_metabolite element_icon_close'/>;

    let documentation_op = {
        'Publication': {
            'label': 'publication',
            'desc': 'For each publication the following information is extracted and stored:',
            'struct': [
                {'name': project_name+' Publication ID (OPP)', 'desc': 'Unique identifier created for the publication entries in '+project_name+'.'},
                {'name': 'PubMed ID (PMID)', 'desc': 'PubMed Identification number.'},
                {'name': 'Digital Object Identifier (doi)', 'desc': 'The doi of the publication.'},
                {'name': 'Title', 'desc': 'Title of the publication.'},
                {'name': 'Author(s)', 'desc': 'List of publication authors, the first author is also extracted for a shorter display.'},
                {'name': 'Journal', 'desc': 'The name of the publication source.'},
                {'name': 'Publication Date', 'desc': 'Date of publication (with respect to the PMID or doi).'}
            ],
            'link': {
                'url': '/publications',
                'label': 'Browse Publications'
            }
        },
        'Platform':{
            'label': 'platform',
            'desc': 'Omics platform used to analyse the samples',
            'struct': [
                {'name': 'Platform name', 'desc': 'Name of the platform.'},
                {'name': 'Platform full name', 'desc': 'Full name of the platform.'},
                {'name': 'Technique', 'desc': 'Short description of the technique used on the platform.'},
                {'name': 'Type', 'desc': 'Omics type detected by the platform.'},
                {'name': 'Version', 'desc': 'Platform version (if available).'}
            ],
            'link': {
                'url': '/platforms',
                'label': 'Browse Platforms'
            }
        },
        'Cohort': {
            'label': 'cohort',
            'desc': 'Cohorts used in the to build the samples',
            'struct': [
                {'name': 'Cohort name', 'desc': 'Cohort short name.'},
                {'name': 'Cohort full name', 'desc': 'Full name of the cohort.'},
                {'name': 'URL', 'desc': 'Link to the cohort/study website.'}
            ],
            'link': {
                'url': '/cohorts',
                'label': 'Cohorts List'
            }
        },
        'Sample': {
            'label': 'sample',
            'desc': 'Information describing the samples used to train and validate each Genetic Score.',
            'struct': [
                {'name': 'Sample Number', 'desc': 'Number of individuals included in the sample.'},
                {'name': 'Sample Cases', 'desc': 'Number of individual cases in the sample.'},
                {'name': 'Sample Controls', 'desc': 'Number of individual controls in the sample.'},
                {'name': 'Sample Male Percent', 'desc': 'Percentage of male individuals in the sample.'},
                // {'name': 'Age of Study Participants', 'desc': 'A summary (mean/median, range/confidence intervals) of study participants ages.'},
                {'name': 'Broad Ancestry Category', 'desc': <>Author reported ancestry is mapped to the best matching ancestry category from the NHGRI-EBI GWAS Catalog framework (<Href href='https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5815218/table/Tab1/?report=objectonly' text='Table 1, Morales et al. (2018)'/>).</>},
                {'name': 'Ancestry Assignment', 'desc': 'Describe how the ancestry category was assigned.'},
                {'name': 'Cohort(s)', 'desc': 'List of Cohorts used to create the Sample.'},
            ]
        },
        'Genetic Score': {
            'label': 'genetic_score',
            'desc': 'Each Genetic Score in the database is given a unique '+project_name+' ID to identify it. The following information is extracted, and associated with each Genetic Score in '+project_name+':',
            'struct': [
                {'name': project_name+' ID', 'desc': 'Unique identifier created for the genetic score in '+project_name+'.'},
                {'name': project_name+' name', 'desc': 'Name used by the author to refer to the genetic score before an '+project_name+' identifier has been assigned.'},
                {'name': 'Reported Molecular Trait', 'desc': 'Molecular trait (Gene, Protein, Metabolite, ...) identifier and/or name as reported by the author.'},
                {'name': 'Original Genome Build', 'desc': 'The version of the genome that the variants present in the Genetic Score are associated with.'},
                {'name': 'Number of Variants', 'desc': 'Number of variants used to calculate the Genetic Score. In the future this will include a more detailed description of the types of variants present.'},
                {'name': 'Genetic Score Development Method', 'desc': 'The name or description of the method or computational algorithm used to develop the Genetic Score.'},
                // {'name': 'Genetic Score Development Details/Relevant Parameters', 'desc': 'A description of the relevant inputs and parameters relevant to the Genetic Score development method/process.'},
                // {'name': 'Species', 'desc': 'Species targeted in this Genetic Score'},
                {'name': 'Molecular Traits',  'desc': <>Molecular Traits linked to the Genetic Score: <span className='fw-bold'>Gene</span>, <span className='fw-bold'>Transcript</span>, <span className='fw-bold'>Protein</span>, <span className='fw-bold'>Metabolite</span>.</>},
                {'name': 'Ancestry distribution', 'desc': 'Distribution of the ancestries in the training and validation of the Genetic Score.'},
                {'name': 'License/Terms of Use', 'desc': 'License/Terms of Use that applies to the Genetic Score.'}
            ],
            'link': {
                'url': '/scores',
                'label': 'Browse Genetic Scores'
            }
        },
        'Dataset': {
            'label': 'dataset',
            'desc': 'In '+project_name+', a dataset is a set of genetic scores, within a same study, that have a common platform and cell/tissue. In most cases, the genetic scores share the same ancestry.',
            'struct': [
                {'name': project_name+' Dataset ID (OPD)', 'desc': 'Unique identifier created for the dataset entries in '+project_name+'.'},
                {'name': 'Dataset Name', 'desc': 'Name of the dataset (if available).'},
                {'name': 'Publication', 'desc': 'Associated Publication.'},
                {'name': 'Platform', 'desc': 'Associated Platform.'},
                {'name': 'Omics Type', 'desc': 'Data type detected by the platform (e.g. gene, protein, metabolite).'},
                {'name': 'Training Window', 'desc': 'Type of training window used for the variants (Genome-wide, Cis-only, ...)' },
                {'name': 'Study URL', 'desc': 'Link to the study page. When possible, it should be specific to the dataset.'},
                {'name': 'Genetic Score Development Method', 'desc': 'The name or description of the method or computational algorithm used to develop the Genetic Scores of this dataset.'},
                {'name': 'Genetic Score Count', 'desc': 'Number of Genetic Scores associated with the dataset'},
                {'name': 'PheWAS Count', 'desc': 'Number of PheWAS associated with the Genetic Scores of the dataset'},
                {'name': 'Reported cell/tissue', 'desc': 'Biological cell or tissue collected to be analyzed on the platform, as reported by the authors'},
                {'name': 'Mapped cell/tissue', 'desc': 'Reported cell/tissue mapped to an ontology for grouping and comparison across '+project_name+' data'},
                {'name': 'Training Sample(s)', 'desc': 'Set of Samples used to create and train the Genetic Scores in the dataset'},
                {'name': 'Validation Sample(s)', 'desc': 'Set of Samples used to validate the Genetic Scores in the dataset'},
                // {'name': 'Species', 'desc': 'Species targeted in this study'},
                {'name': 'Data files URLs', 'desc': 'JSON structure listing the URLs of the different types of datafiles available for download.'},
                {'name': 'License/Terms of Use', 'desc': 'License/Terms of Use that applies to the Genetic Scores of the Dataset.'}
            ],
            'link': {
                'url': '/datasets',
                'label': 'Browse Datasets'
            }
        },
        'Performance Metrics': {
            'label': 'perf',
            'desc': 'Each evaluation of a Genetic Score is stored as Performance Metric, with information about the linked Genetic Score and Sample information',
            'struct': [
                {'name': 'Genetic Score', 'desc': 'Associated Genetic Score'},
                {'name': 'Dataset', 'desc': 'Associated Dataset (includes Publication, Platform and Cell/Tissue)'},
                {'name': 'Sample', 'desc': 'Associated Sample'},
                {'name': 'Cohort label', 'desc': 'Shortcut to retrieve the cohort short name/label'},
                {'name': 'Metric value', 'desc':
                    <div>
                        <div className='mb-2'>A list of metrics used to evaluate the performance of the Genetic Score within a Sample/Cohort</div>
                        <ul className='mb-0'>
                            <li key="name"><span className='fw-bold'>Name</span>: Name of the metric method (e.g. Proportion of the variance explained).</li>
                            <li key="name_short"><span className='fw-bold'>Name short</span>: Shorter name of the metric method (e.g. R<sup>2</sup>).</li>
                            <li key="type"><span className='fw-bold'>Type</span>: Type of metric (e.g. Pearson's correlation).</li>
                            <li key="estimate"><span className='fw-bold'>Estimate value</span>: Metric estimate value.</li>
                            <li key="p-value"><span className='fw-bold'>P-value</span>: P-value associated with the Metric.</li>
                        </ul>
                    </div>
                }
            ]
        },
        'Pathway': {
            'label': 'pathway',
            'desc': '', // Replaced by some text in the 'fetchExternalSources()' function
            'struct': [
                {'name': 'Name', 'desc': 'Name of the Pathway'},
                {'name': 'External Identifier', 'desc': 'Pathway external identifier (e.g. R-HSA-156582 from Reactome)'},
                {'name': 'External Source', 'desc': 'Pathway external source (e.g. Reactome)'},
                {'name': 'Parent External Identifier', 'desc': 'List of parent Pathway external ID(s)'},
                {'name': 'Top Level', 'desc': 'Flag to indicate if the Pathway is top-level or not in Reactome'},
                {'name': 'Super Pathways', 'desc': 'List of top-level parent Pathway'}
            ],
            'link': {
                'url': '/pathways',
                'label': 'Browse Pathways'
            }
        },
        'Molecular Trait': {
            'label': 'molecular_trait',
            'desc': <>
                        <div>It describes the different Molecular Traits (e.g. Gene, Transcript, Protein and Metabolite).</div>
                        <div>The data structure <span className='fw-bold'>common to all</span> Molecular Traits are labelled with the icon<span className='ms-1'>{all_mt}</span>.</div>
                        <div>The specific structures of each Molecular Trait are labelled with the corresponding icons:</div>
                        <div>
                            <span className='me-1'>{gene}</span><span className='fw-bold'>Gene</span>
                            <span className='ms-2 me-1'>{transcript}</span><span className='fw-bold'>Transcript</span>
                            <span className='ms-2 me-1'>{protein}</span><span className='fw-bold'>Protein</span>
                            <span className='ms-2 me-1'>{metabolite}</span><span className='fw-bold'>Metabolite</span>
                        </div>
                    </>,
            'struct': [
                {'name': <div className='d-flex justify-content-between'><span>Name</span><span>{all_mt}</span></div>, 'desc': 'Name of the Molecular Trait.'},
                {'name': <div className='d-flex justify-content-between'><span>External Identifier</span><span>{all_mt}</span></div>, 'desc': 'Molecular Trait external identifier (e.g. P16581 from UniProt).'},
                {'name': <div className='d-flex justify-content-between'><span>External Source</span><span>{all_mt}</span></div>, 'desc': 'Molecular Trait external source (e.g. Ensembl, UniProt, ChEBI).'},
                {'name': <div className='d-flex justify-content-between'><span>Synonyms</span><span>{all_mt}</span></div>, 'desc': 'List of Molecular Trait synonyms.'},
                {'name': <div className='d-flex justify-content-between'><span>External References</span><span>{all_mt}</span></div>, 'desc': 'List of Molecular Trait external references.'},
                {'name': <div className='d-flex justify-content-between'><span>Biotype</span><span><span className='ms-2'>{gene}</span><span className='ms-1'>{transcript}</span></span></div>, 'desc': 'Molecular trait biotype.'},
                {'name': <div className='d-flex justify-content-between'><span>Retired gene model</span><span className='ms-2'>{gene}</span></div>, 'desc': 'Indicate if the Molecular Trait entry has been retired/removed for the external source.'},
                {'name': <div className='d-flex justify-content-between'><span>Gene</span><span className='ms-2'>{protein}</span></div>, 'desc': 'Associated Gene.'},
                {'name': <div className='d-flex justify-content-between'><span>Pathways</span><span><span className='ms-2'>{gene}</span><span className='ms-1'>{protein}</span><span className='ms-1'>{metabolite}</span></span></div>, 'desc': 'Associated Pathways.'},
            ]
        },
        'Cell & Tissue': {
            'label': 'cell_tissue',
            'desc': '', // Replaced by some text in the 'fetchExternalSources()' function
            'struct': [
                {'name': 'Identifier', 'desc': 'External identifier from the ontology (e.g. EFO)'},
                {'name': 'Label', 'desc': 'Cell or tissue short name/label'},
                {'name': 'Description', 'desc': 'Detailed description of the cell or tissue'},
                {'name': 'URL', 'desc': 'External URL to the ontology entry'},
                {'name': 'type', 'desc': 'Type of the ontology entry (cell, tissue)'},
            ],
            'link': {
                'url': '/tissues',
                'label': 'Browse Cells & Tissues'
            }
        },
        'Phenotype': {
            'label': 'phenotype',
            'desc': '', // Replaced by some text in the 'fetchExternalSources()' function
            'struct': [
                {'name': 'Identifier', 'desc': 'External identifier of the Phenotype from the ontology (e.g. EFO).'},
                {'name': 'Label', 'desc': 'Phenotype name/label.'},
                {'name': 'Description', 'desc': 'Detailed description of the Phenotype'},
                {'name': 'Category', 'desc': 'Phenotype category.'},
                {'name': 'Source', 'desc': 'External source of the Phenotype (e.g. EFO).'},
                {'name': 'URL', 'desc': 'External URL to the ontology entry'},
                {'name': 'Reported traits', 'desc': 'List of traits mapped to the phenotype ontology'}
                // {'name': 'Child phenotype(s)', 'desc': 'Children entries of the Phenotype from the ontology.'}
            ],
            'link': {
                'url': '/phenotypes',
                'label': 'Browse Phenotypes'
            }
        },
        'Score PheWAS': {
            'label': 'score_phewas',
            'desc': 'Phenome-wide association studies (PheWAS) data, using Genetic Scores from '+project_name+'.',
            'struct': [
                {'name': 'Score', 'desc': 'Associated Score.'},
                {'name': 'Phenotypes', 'desc': 'List of associated Phenotypes.'},
                {'name': 'Dataset', 'desc': 'Associated Dataset.'},
                {'name': 'Publication', 'desc': 'Publication of the PheWAS.'},
                {'name': 'Samples', 'desc': 'Associated Sample(s) (control/cases, percentage male participants, cohorts).'},
                {'name': 'Method description', 'desc': 'Description of the method/tool used to calculate the PheWAS.'},
                {'name': 'Other data values', 'desc':
                    <div>
                        <div className='mb-2'>A list of data used to evaluate the association between a Genetic Score and a phenotype</div>
                        <ul className='mb-0'>
                            <li key="hr"><span className='fw-bold'>HR</span>: Hazard Ratio with confidence interval.</li>
                            <li key="z-score"><span className='fw-bold'>Z-score</span> or Standard score.</li>
                            <li key="p-value"><span className='fw-bold'>P-value</span></li>
                            <li key="fdr"><span className='fw-bold'>FDR</span>: False Discovery Rate adjusted P-value (&lt;0.5).</li>
                            <li key="bonferroni"><span className='fw-bold'>Bonferroni</span>: Bonferroni adjusted P-value</li>
                            <li key="effect_size"><span className='fw-bold'>Effect size</span></li>
                            <li key="var_gene_exp"><span className='fw-bold'>Variance Gene Expression</span>: Variance of the gene expression</li>
                        </ul>
                    </div>
                },
                {'name': 'Variants number used', 'desc': 'Number of variants from the genetic score used in the PheWAS.'},
                {'name': 'Variants fraction found', 'desc': 'Fraction of variants used from the genetic score used in the PheWAS.'}
            ],
            'link': {
                'url': '/phewas',
                'label': 'Browse PheWAS'
            }
        }
    }

    const data_prefix = "struct_";

    const fetchExternalSources = async () => {
        const data = await restApiCall('external_source/all');
        if (data && data.results) {
            const results = data.results;
            const es_data = {}
            for (let i=0; i<results.length; i++) {
                const res = results[i];
                es_data[res.name] = { 'version': res.version, 'url': res.url}
            }
            // Pathway
            documentation_op['Pathway'].desc = <>
                <p>The Pathways come from <Href text="Reactome" href={es_data['Reactome'].url}/> (version <code>{es_data['Reactome'].version}</code>) and the mapping pathways-genes and pathways-metabolites have be done using the mappings files from the <Href href='https://reactome.org/download-data' text={<>Reactome "Identifier mapping files <ArrowRight /> All levels of the pathway hierarchy"</>}/>.</p>
                <span>From the file category "All levels of the pathway hierarchy" we used:</span>
                <ul>
                    <li>The <Href text="Ensembl to pathways" href="https://reactome.org/download/current/Ensembl2Reactome_All_Levels.txt"/> file to map the genes (<i>Ensembl2Reactome_All_Levels.txt</i>), and to map the proteins by extension.</li>
                    <li>The <Href text="ChEBI to pathways" href="https://reactome.org/download/current/ChEBI2Reactome_All_Levels.txt"/> file to map the metabolites (<i>ChEBI2Reactome_All_Levels.txt</i>).</li>
                </ul>
            </>
            // Phenotype
            documentation_op['Phenotype'].desc = <>
                <p>Phenotypes used in the Phenome-wide association analysis (PheWAS) part of {project_name}. All the phenotypes are mapped to the <Href text="EFO ontology" href={es_data['EFO'].url}/> (version <code>{es_data['EFO'].version}</code>) to facilitate grouping and comparability.</p>
            </>
            // Cell & Tissue
            documentation_op['Cell & Tissue'].desc = <>
                <p>Cell and tissue entries are mapped the <Href text="EFO ontology" href={es_data['EFO'].url}/> (version <code>{es_data['EFO'].version}</code>) in order to facilitate the cell/tissue comparaison, grouping and filtering.</p>
            </>
            // Molecular traits
            documentation_op['Molecular Trait'].external_source = <>
                <h6 className='fw-bold'>External Sources</h6>
                <ul>
                    <li>Genes and Transcripts: <Href href={es_data['Ensembl'].url} text={'Ensembl'}/> version <code>{es_data['Ensembl'].version}</code></li>
                    <li>Proteins: <Href href={es_data['UniProt'].url} text={'UniProt'}/> version <code>{es_data['UniProt'].version}</code>.</li>
                    <li>Metabolites: <Href href={es_data['ChEBI'].url} text={'ChEBI'}/> version <code>{es_data['ChEBI'].version}</code> and <Href href={es_data['HMDB'].url} text={'HMDB'}/> version <code>{es_data['HMDB'].version}</code>.</li>
                </ul>
            </>
            setDocumentationOPData(documentation_op)
        }
    }

    // Table of Content
    const items_cat = Object.keys(documentation_op); // Will be used as "items_right"
    let table_of_content = {}
    for (let i=0; i<items_cat.length;i++) {
        const cat_name = items_cat[i];
        const cat_id = documentation_op[cat_name].label;
        table_of_content[cat_id] = cat_name;
    }

    useEffect(() => {
        fetchExternalSources();
    },[])

    return (
      <>
        <PageTitleSimple title='Data Description'/>
        <div>
            <p>
                This page contains information regarding the contents of {project_name} and the data structure of its main components.
            </p>
        </div>
        <TableOfContent title={'List of data structures'} content_headers={table_of_content} prefix={data_prefix} tosort='true'/>
        { documentationOPData ?
            Object.keys(documentationOPData).sort().map((model_name) => <Container key={data_prefix+documentationOPData[model_name].label} title={model_name} content={documentationOPData[model_name]} prefix={data_prefix}/>)
            : ''
        }
      </>
    );
};

export default Documentation;