import { List, ListItem, Typography, Divider } from "@mui/material"
import { FilterRadioGroup, FilterCheckboxGroup, FilterSelect } from "components/inputs/FilterFields"

/**
 * Offcanvas filter menu for Product List
 * Contains filters that are not in the quick filters (Status, Product Type, Discount, Order By, etc.)
 */
export const ProductListFilter = ({ filters = [], setFilters }) => {

    const handleChange = (name, data) => {
        const others = filters.filter((item) => item.field != name)
        setFilters(others.concat(data))
    }

    const status = [
        { value: 'active', text: 'Active' },
        { value: 'inactive', text: 'Inactive' },
    ]

    const productType = [
        { value: 'daily', text: 'Daily' },
        { value: 'standard', text: 'Standard' },
    ]

    const discount = [
        { value: 'true', text: 'With Discount' },
        { value: 'false', text: 'Without Discount' },
    ]

    return (
        <List>
            <ListItem>
                <Typography variant="h5">Filter Products</Typography>
            </ListItem>
            
            <Divider flexItem />
            <ListItem>
                <FilterRadioGroup name="status" data={status} label="Status" filters={filters} onChange={handleChange} />
            </ListItem>
            
            <Divider flexItem />
            <ListItem>
                <FilterCheckboxGroup name="product_type" data={productType} label="Product Type" filters={filters} onChange={handleChange} />
            </ListItem>
            
            <Divider flexItem />
            <ListItem>
                <FilterRadioGroup name="has_discount" data={discount} label="Discount" filters={filters} onChange={handleChange} />
            </ListItem>
        </List>
    )
}

