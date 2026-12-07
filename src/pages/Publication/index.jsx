import { useState, useEffect } from 'react';
import { useParams } from 'react-router';
import FormLabel from '@mui/material/FormLabel';
import { Sliders } from 'react-bootstrap-icons';
import restApiCall from '../../components/RestAPI';
import Href from "../../components/Href";
import DatasetTable from '../../components/DatasetTable';
import { op_subtitle, op_title, HeaderCard, ancestry_labels, stages_list, get_filtered_endpoint } from '../../components/Common';
import { consoleDev, ToggleText, ToggleCard, scoresBadge, datasetBadge, phewasButton, sort_case_insensitive } from '../../components/Generic';
import { select_form, select_form_no_empty_value } from '../../components/Form';
import AncestryLegend from '../../components/ancestry/AncestryLegend';


function Publication() {
    let { opp_id } = useParams();

    const data_type = 'dataset';
    const url_suffix = data_type+'/search?website=1&opp_id='+opp_id;

    const [publicationData, setPublicationData] = useState([])
    const [publicationTitle, setPublicationTitle] = useState('')
    const [platforms, setPlatforms] = useState([]);
    const [omicsTypes, setOmicsTypes] = useState([]);
    const [tissues, setTissues] = useState({});
    const [tissuesLabels, setTissuesLabels] = useState([]);
    const [selectedAncestry, setSelectedAncestry] = useState('');
    const [selectedStage, setSelectedStage] = useState('a');
    const [selectedPlatform, setSelectedPlatform] = useState('');
    const [selectedOmicsType, setSelectedOmicsType] = useState('');
    const [selectedTissue, setSelectedTissue] = useState('')
    const [filterSelection, setFilterSelection] = useState({});
    const [datasetsEndpoint, setDatasetsEndpoint] = useState(url_suffix);
    const [datasetsData, setDatasetsData] = useState([])

    const ancestry_labels_data = ancestry_labels();

    const fetchPublicationData = async () => {
        const publication_data = await restApiCall('publication/'+opp_id);
        consoleDev(publication_data);
        setPublicationData(publication_data);
        const year = publication_data.date_publication ? publication_data.date_publication.split('-')[0] : undefined
        setPublicationTitle("Publication: "+publication_data.id+' ('+publication_data.firstauthor+' - '+year+')')
    }

    const fetchDatasetData = async (dataset_url) => {
        if (!dataset_url) {
            dataset_url = url_suffix;
        }
        const datasets_data = await restApiCall(dataset_url);
        setDatasetsData(datasets_data.results);
    }

    // Convert date into DD/MM/YYYY format
    const convertPublicationDate = () => {
        if (publicationData.date_publication) {
            const date_array = publicationData.date_publication.split('-')
            return date_array[2]+"/"+date_array[1]+"/"+date_array[0]
        }
    }

    const fetchPlatforms = async () => {
        const platforms = await restApiCall('platform/all?opp_id='+opp_id);
        if (platforms.results) {
            let platforms_data = {};
            let omics_types_list = [];
            for (let i=0; i<platforms.results.length; i++) {
                const platform_item = platforms.results[i];
                const platform_type = platform_item.type;
                platforms_data[platform_item.name] = platform_type;
                if (!omics_types_list.includes(platform_type)) {
                    omics_types_list.push(platform_type);
                }
            }
            setPlatforms(platforms_data);
            setOmicsTypes(omics_types_list.sort());
        }
    }

    const fetchTissues = async () => {
        const tissues = await restApiCall('tissue/all?opp_id='+opp_id);
        if (tissues.results) {
            let tissue_data = {};
            for (let i=0; i<tissues.results.length; i++) {
                const tissue = tissues.results[i];
                tissue_data[tissue.label] = tissue.id;
            }
            const tissue_label = Object.keys(tissue_data);
            setTissues(tissue_data);
            const sorted_labels = sort_case_insensitive(tissue_label)
            setTissuesLabels(sorted_labels);
        }
    }

    const get_scores_count = () => {
        let scores_count = 0;
        for (let i=0; i< datasetsData.length; i++) {
            scores_count += datasetsData[i].scores_count;
        }
        return scoresBadge(scores_count);
    }

    const get_information_content = () => {
		return (
			<>
                { publicationData.title ? <tr><td>Title</td><td>{publicationData.title}</td></tr>:''}
                { publicationData.pmid ?
                    <>
                        <tr><td>PubMed ID</td><td><Href href={process.env.URL_ROOT_PUBMED+publicationData.pmid} text={publicationData.pmid}/></td></tr>
                    </> : ''
                }
                { publicationData.doi ? <tr><td>doi</td><td><Href href={process.env.URL_ROOT_DOI+publicationData.doi} text={publicationData.doi}/></td></tr>:''}
                { publicationData.date_publication ? <tr><td>Publication Date</td><td>{convertPublicationDate()}</td></tr>:''}
                { publicationData.journal ? <tr><td>Journal</td><td>{publicationData.journal}</td></tr>:''}
                { publicationData.authors ? <tr><td>Authors</td><td><ToggleText text={publicationData.authors} limit='80' /></td></tr>:''}
                { datasetsData ? <tr><td>Number of scores</td><td>{get_scores_count()}{ datasetsData.length > 1 ? <span className='fw-bold separator_1'>Datasets: {datasetBadge(datasetsData.length)}</span>:''}</td></tr>:''}
                { publicationData.phewas_count ? <tr><td>Number of linked PheWAS</td><td>{phewasButton(publicationData.phewas_count,publicationData.id)}</td></tr>:''}
            </>
        )
    }

    const updateFilterSelection = (type,value) => {
        let filter_selection = filterSelection
        filter_selection[type] = value
        setFilterSelection(filter_selection);
    }

    const updateDatasetsEndpoint = () => {
        const dataset_url = get_filtered_endpoint(url_suffix,filterSelection);
        setDatasetsEndpoint(dataset_url)
        return dataset_url;
    }

    const handleAncestryChange = async (event) => {
        setSelectedAncestry(event.target.value);
        updateFilterSelection('anc',event.target.value);
    }

    const handleStageChange = async (event) => {
        setSelectedStage(event.target.value);
        updateFilterSelection('stage',event.target.value);
    }

    const handlePlatformChange = async (event) => {
        setSelectedPlatform(event.target.value);
        updateFilterSelection('platform',event.target.value);
    }

    const handleOmicsTypeChange = async (event) => {
        setSelectedOmicsType(event.target.value);
        updateFilterSelection('omics_type',event.target.value);
    }

    const handleTissueChange = async (event) => {
        setSelectedTissue(event.target.value);
        updateFilterSelection('tissue',event.target.value);
    }

    useEffect(() => {
        fetchPublicationData();
        fetchDatasetData();
        fetchPlatforms();
        fetchTissues();
    },[])

    useEffect(() => {
        const dataset_url_suffix = updateDatasetsEndpoint();
        if (dataset_url_suffix) {
            fetchDatasetData(dataset_url_suffix);
        }
    },[selectedAncestry, selectedStage, selectedPlatform, selectedOmicsType, selectedTissue])


    return (
        <>
            { publicationData && publicationTitle ?
                <>
                    {op_title('publication', publicationData, publicationData.id, false, publicationTitle)}
                    <HeaderCard type='publication' content={get_information_content()} />
                </>
                :''
            }
            <div className='mt-5'></div>
            {op_subtitle('hl','Dataset',datasetsData.length)}
            <div className='cards_filter_container_cols_3 mt-3 mb-3'>
                {/* Filter Form */}
                <div>
                    { platforms && tissues && omicsTypes ?
                        <div className="card p-0 me-3">
                            {/* <div className="card-header"><h6 className="mb-0">Ancestry filter</h6></div> */}
                            <ToggleCard title={<><Sliders className='me-2 mt_minus_1px'/><span className='mt-1'>Datasets filter</span></>} id='filter_div' type='button_blue' open='1'/>
                            <div className="card-body d-inline p-2" id='filter_div'>
                                <div className="card-text">
                                    <div className='op_filter_container_3'>
                                        <div className='compact_form'>
                                            <div>
                                                {/* Ancestry */}
                                                <div>
                                                    <FormLabel id="anc_label" className='op_form_label'>Ancestry filter</FormLabel>
                                                </div>
                                                {select_form('Ancestry',selectedAncestry,ancestry_labels_data,handleAncestryChange)}
                                                {select_form_no_empty_value('Stage',selectedStage,stages_list,handleStageChange)}
                                              </div>
                                        </div>
                                        <div className='compact_form'>
                                            <div>
                                                <FormLabel id="study_label" className='op_form_label'>Study type</FormLabel>
                                            </div>
                                            {/* Platform */}
                                            {select_form('Platform',selectedPlatform,platforms,handlePlatformChange)}
                                            {/* Omics Type */}
                                            {select_form('Omics Type',selectedOmicsType,omicsTypes,handleOmicsTypeChange)}
                                            <div className="op_form_h_sep"></div>
                                            {/* Cell/Tissue */}
                                            {select_form('Cell & Tissue',selectedTissue,tissuesLabels,handleTissueChange,tissues)}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div> : ''
                    }
                </div>
                <div>
                    <div>
                        <AncestryLegend />
                    </div>
                </div>
            </div>
            <div className='d-flex mb-5' id='dataset_table'>
                <DatasetTable key={datasetsEndpoint} data={datasetsData} page="publication" />
            </div>
        </>
    )
}

export default Publication
