import { Box, Checkbox, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material'
import DailyUpdateRow from './DailyUpdate.List.Row'

/**
 * Daily Update table component
 * Matches Category table pattern
 */
const DailyUpdateTable = ({ products, updates, selectedProducts, onUpdate, onSelectProduct, onSelectAll }) => {
    const allSelected = products.length > 0 && products.every((p) => selectedProducts.has(p.id))
    const someSelected = products.some((p) => selectedProducts.has(p.id))
    
    if (products.length === 0) {
        return (
            <Box textAlign="center" p={4}>
                <Typography color="text.secondary">No products found</Typography>
            </Box>
        )
    }

    return (
        <Box sx={{ position: 'relative', maxHeight: 'calc(100vh - 350px)', overflow: 'auto' }}>
            <TableContainer>
                <Table stickyHeader>
                    <TableHead>
                        <TableRow>
                            <TableCell padding="checkbox" sx={{ fontWeight: 700, bgcolor: '#f5f5f5', width: 48 }}>
                                <Checkbox
                                    indeterminate={someSelected && !allSelected}
                                    checked={allSelected}
                                    onChange={(e) => onSelectAll(e.target.checked)}
                                    color="primary"
                                />
                            </TableCell>
                            <TableCell sx={{ minWidth: 150, fontSize: '14px', fontWeight: 700, bgcolor: '#f5f5f5' }}>PRODUCTS</TableCell>
                            <TableCell align="right" sx={{ minWidth: 150, fontSize: '14px', fontWeight: 700, bgcolor: '#f5f5f5' }}>REGULAR PRICE </TableCell>
                            <TableCell sx={{ minWidth: 150, fontSize: '14px', fontWeight: 700, bgcolor: '#f5f5f5' }}>DISCOUNT TYPE</TableCell>
                            <TableCell align="right" sx={{ minWidth: 150, fontSize: '14px', fontWeight: 700, bgcolor: '#f5f5f5' }}>DISCOUNT VALUE</TableCell>
                            <TableCell align="right" sx={{ minWidth: 150, fontSize: '14px', fontWeight: 700, bgcolor: '#f5f5f5' }}>SELLING PRICE</TableCell>
                            <TableCell align="right" sx={{ minWidth: 150, fontSize: '14px', fontWeight: 700, bgcolor: '#f5f5f5' }}>STOCK QUANTITY</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {products.map((product) => (
                            <DailyUpdateRow
                                key={product.id}
                                product={product}
                                update={updates[product.id] || {}}
                                selected={selectedProducts.has(product.id)}
                                onUpdate={onUpdate}
                                onSelect={onSelectProduct}
                            />
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    )
}

export default DailyUpdateTable

