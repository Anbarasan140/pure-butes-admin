import { Box, Checkbox, FormControl, InputLabel, MenuItem, Select, TableCell, TableRow, TextField, Typography } from '@mui/material'
import { getCurrencyData, getImageUrl } from '../../../utils/helpers'
import DirhamIcon from '../../../assets/images/dirham-symbol.png'
import DirhamIconColor from '../../../assets/images/Dirham-Symbol-color.png'
import { Stack } from '@mui/system'

/**
 * Daily Update product row component
 * Matches Category row pattern
 */
const DailyUpdateRow = ({ product, update, selected, onUpdate, onSelect }) => {
    // Use regular_price from API (not original_price)
    const effectiveRegularPrice = update.regular_price !== undefined && update.regular_price !== null 
        ? parseFloat(update.regular_price) 
        : parseFloat(product.regular_price) || 0
    
    // Determine discount type and value from API response or updates
    // Priority: update > product.product_discount > product discount fields
    let currentDiscountType = update.discount_type
    let currentDiscountValue = update.discount_value
    
    console.log('Product:', product);
    console.log('Update:', update);
    
    // If not in update, derive from API response
    if (currentDiscountType === undefined) {
        // First check product_discount object (most reliable source)
        if (product.product_discount && product.product_discount.status === 'active') {
            currentDiscountType = product.product_discount.discount_type
            currentDiscountValue = parseFloat(product.product_discount.discount_value) || 0
        } 
        // Fall back to has_discount flag and individual discount fields
        else if (product.has_discount === true || product.has_discount === 1 || product.has_discount === '1') {
            const discountPercentage = product.discount_percentage ? parseFloat(product.discount_percentage) : 0
            const discountAmount = product.discount_amount ? parseFloat(product.discount_amount) : 0
            
            // Determine which discount type is being used based on the selling price
            if (discountPercentage > 0 && discountAmount > 0) {
                // Calculate expected prices for both types
                const priceFromPercentage = parseFloat(product.regular_price) - (parseFloat(product.regular_price) * discountPercentage / 100)
                const priceFromFixed = parseFloat(product.regular_price) - discountAmount
                const actualSellingPrice = parseFloat(product.selling_price)
                
                // Check which calculation is closer to the actual selling price
                if (Math.abs(priceFromFixed - actualSellingPrice) < 0.1) {
                    currentDiscountType = 'fixed'
                    currentDiscountValue = discountAmount
                } else if (Math.abs(priceFromPercentage - actualSellingPrice) < 0.1) {
                    currentDiscountType = 'percentage'
                    currentDiscountValue = discountPercentage
                } else {
                    // Default to percentage if both are off
                    currentDiscountType = 'percentage'
                    currentDiscountValue = discountPercentage
                }
            } else if (discountPercentage > 0) {
                currentDiscountType = 'percentage'
                currentDiscountValue = discountPercentage
            } else if (discountAmount > 0) {
                currentDiscountType = 'fixed'
                currentDiscountValue = discountAmount
            } else {
                currentDiscountType = 'none'
                currentDiscountValue = 0
            }
        } else {
            // No discount
            currentDiscountType = 'none'
            currentDiscountValue = 0
        }
    }
    
    const effectiveDiscountType = currentDiscountType || 'none'
    const effectiveDiscountValue = currentDiscountValue !== undefined && currentDiscountValue !== null 
        ? parseFloat(currentDiscountValue) 
        : 0

    // Calculate selling price
    let sellingPrice = effectiveRegularPrice
    if (effectiveDiscountType === 'percentage' && effectiveDiscountValue > 0) {
        sellingPrice = effectiveRegularPrice - (effectiveRegularPrice * effectiveDiscountValue) / 100
    } else if (effectiveDiscountType === 'fixed' && effectiveDiscountValue > 0) {
        sellingPrice = effectiveRegularPrice - effectiveDiscountValue
    }
    
    // Use API's selling_price if no updates and it's available
    if (Object.keys(update).length === 0 && product.selling_price !== undefined) {
        sellingPrice = parseFloat(product.selling_price) || sellingPrice
    }
    
    if (!Number.isFinite(sellingPrice) || sellingPrice < 0) {
        sellingPrice = 0
    }

    const CurrencyWithIcon = ({ amount, color = false, ...props }) => {
        const currencyData = getCurrencyData(amount);
        
        return (
            <Stack direction="row" spacing={0.5} alignItems="center" sx={{justifyContent: 'end'}} {...props}>
                <span style={{paddingRight: '1px', color: color ?? '#749633'}}>₹</span>
                <span>{currencyData.amount}</span>
            </Stack>
        );
    };

    const hasDiscount =
        effectiveDiscountType !== 'none' &&
        effectiveDiscountValue > 0 &&
        sellingPrice < effectiveRegularPrice

    const handleDiscountTypeChange = (newType) => {
        console.log('Changing discount type to:', newType);
        console.log('Current effectiveDiscountType:', effectiveDiscountType);
        console.log('Current update object:', update);
        
        // OPTION 1: If your onUpdate supports batch updates (passing an object)
        // Try this first - check if your parent's onUpdate can handle this
        if (typeof onUpdate === 'function' && onUpdate.length === 2) {
            // Batch update
            onUpdate(product.id, {
                discount_type: newType,
                discount_value: newType === 'none' ? 0 : effectiveDiscountValue
            })
        } else {
            // OPTION 2: Sequential updates (current approach)
            // Update discount type first
            onUpdate(product.id, 'discount_type', newType)
            
            // If changing to 'none', also clear the discount value
            if (newType === 'none') {
                // Small delay to ensure first update completes
                setTimeout(() => {
                    onUpdate(product.id, 'discount_value', 0)
                }, 10)
            }
        }
    }

    const handleDiscountValueChange = (e) => {
        const value = e.target.value

        if (value === '' || value === null) {
            onUpdate(product.id, 'discount_value', 0)
        } else {
            const numValue = parseFloat(value)
            if (!isNaN(numValue)) {
                onUpdate(product.id, 'discount_value', numValue)
            }
        }

        onUpdate(product.id, 'discount_type', effectiveDiscountType)
    }

    const getDiscountDisplayValue = () => {
        if (effectiveDiscountType === 'none') {
            return ''
        }
        
        // If there's an update value, use it
        if (update.discount_value !== undefined && update.discount_value !== null) {
            return update.discount_value
        }
        
        // Otherwise use the effective value
        return effectiveDiscountValue || ''
    }

    return (
        <TableRow key={product.id}>
            <TableCell padding="checkbox">
                <Checkbox checked={selected} onChange={() => onSelect(product.id)} color="primary" />
            </TableCell>
            <TableCell>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    {product.image_url && (
                        <Box component="img" src={getImageUrl(product.image_url)} alt={product.name} sx={{ width: 50, height: 50, objectFit: 'cover', borderRadius: 1 }} />
                    )}
                    <Box>
                        <Typography variant="h5" fontWeight="medium">
                            {product.name}
                        </Typography>
                        <Typography variant="h6" color="text.secondary">
                            {product.item_code}
                        </Typography>
                    </Box>
                </Box>
            </TableCell>
            <TableCell align="right">
                <TextField
                    type="number"
                    size="medium"
                    value={update.regular_price !== undefined ? update.regular_price : (product.regular_price ? parseFloat(product.regular_price) : '')}
                    onChange={(e) => onUpdate(product.id, 'regular_price', parseFloat(e.target.value) || 0)}
                    inputProps={{ min: 0, step: 0.01 }}
                    sx={{ width: 120 }}
                    placeholder="0.00"
                />
            </TableCell>
            <TableCell>
                <FormControl size="small" sx={{ width: 120 }}>
                    <InputLabel>Discount</InputLabel>
                    <Select
                        value={effectiveDiscountType}
                        label="Discount"
                        onChange={(e) => handleDiscountTypeChange(e.target.value)}
                    >
                        <MenuItem value="none">None</MenuItem>
                        <MenuItem value="percentage">Percentage</MenuItem>
                        <MenuItem value="fixed">Fixed</MenuItem>
                    </Select>
                </FormControl>
            </TableCell>
            <TableCell align="right">
                <TextField
                    type="number"
                    size="medium"
                    value={getDiscountDisplayValue()}
                    onChange={handleDiscountValueChange}
                    inputProps={{ 
                        min: 0, 
                        step: 0.01, 
                        max: effectiveDiscountType === 'percentage' ? 100 : undefined 
                    }}
                    sx={{ width: 120 }}
                    disabled={effectiveDiscountType === 'none'}
                    placeholder={effectiveDiscountType === 'percentage' ? '0.00' : '0.00'}
                />
            </TableCell>
            <TableCell align="right">
                {hasDiscount ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                        <Typography variant="h5" sx={{ textDecoration: 'line-through', color: 'text.secondary' }}>
                            <CurrencyWithIcon amount={effectiveRegularPrice} />
                        </Typography>
                        <Typography variant="h5" fontWeight="bold" color="success.main">
                            <CurrencyWithIcon amount={sellingPrice} color='true' />
                        </Typography>
                    </Box>
                ) : (
                    <Typography variant="h5">
                        <CurrencyWithIcon amount={sellingPrice} />
                    </Typography>
                )}
            </TableCell>
            <TableCell align="right">
                <TextField
                    type="number"
                    size="medium"
                    value={update.stock_quantity !== undefined ? update.stock_quantity : (product.stock_quantity ? parseFloat(product.stock_quantity) : '')}
                    onChange={(e) => onUpdate(product.id, 'stock_quantity', parseFloat(e.target.value) || 0)}
                    inputProps={{ min: 0, step: 0.01 }}
                    sx={{ width: 120 }}
                    placeholder="0"
                />
            </TableCell>
        </TableRow>
    )
}

export default DailyUpdateRow