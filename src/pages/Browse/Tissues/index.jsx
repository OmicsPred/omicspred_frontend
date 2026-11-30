import { useState, useEffect } from 'react';
import { Sliders } from 'react-bootstrap-icons';
import DataTableFromRestApi from '../../../components/table/DataTableFromRestApi';
import { tissues_columns } from '../../../components/table/columns/tissues';
import { fetch_count_data, browse_title } from '../components/Browse';
import { radio_form } from '../../../components/Form';
import { ToggleCard } from '../../../components/Generic';
import { cell_tissue_types, get_filtered_endpoint } from '../../../components/Common';


function Tissues() {
    const default_type = 'cell_tissue'
    const [tissuesCount, setTissuesCount] = useState()
    const [selectedTissueType, setSelectedTissueType] = useState(default_type)
    const [filterSelection, setFilterSelection] = useState({'tissue_type': default_type});


    const data_type = 'tissue';

    const url_suffix = data_type+'/all';

    const [tissueEndpoint, setTissueEndpoint] = useState(url_suffix);


    const fetchCount = async () => {
        const tissues_count = await fetch_count_data('tissues');
        setTissuesCount(tissues_count);
    }

    const updateFilterSelection = (type,value) => {
        let filter_selection = filterSelection
        filter_selection[type] = value
        setFilterSelection(filter_selection);
    }

    const updateScoreEndpoint = () => {
        setTissueEndpoint(get_filtered_endpoint(url_suffix,filterSelection))
    }

    const handleTissueTypeChange = async (event) => {
        setSelectedTissueType(event.target.value);
        updateFilterSelection('tissue_type',event.target.value);
    }

    useEffect(() => {
        fetchCount();
    },[])

    useEffect(() => {
        updateScoreEndpoint();
    },[selectedTissueType]);


    return (
        <div>
            { browse_title(tissuesCount,data_type,'Cells & Tissues','Cells & Tissues') }
            <div className="mt_minus_1">
                Browse all the Cells and Tissues used to generate the Genetic Scores in {process.env.PROJECT_NAME}.
            </div>
            <div className='d-flex mt-3'>
                <div className="card p-0">
                    <ToggleCard title={<><Sliders className='me-2 mt_minus_1px'/><span>Cells & Tissues filter</span></>} id='filter_div' type='button_blue' open='1'/>
                    <div className="card-body d-inline p-2" id='filter_div'>
                        <div className="card-text">
                            <div className='op_filter_container_3'>
                                <div className='compact_form'>
                                    {/* Cell / Tissue - Type */}
                                    {/* {radio_form('Type',selectedTissueType,cell_tissue_types,handleTissueTypeChange)} */}
                                    {radio_form('',selectedTissueType,cell_tissue_types,handleTissueTypeChange)}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="mt-4">
                <DataTableFromRestApi key={tissueEndpoint} table_key={tissueEndpoint} url_suffix={tissueEndpoint} columns={tissues_columns}/>
            </div>
        </div>
    );
}

export default Tissues