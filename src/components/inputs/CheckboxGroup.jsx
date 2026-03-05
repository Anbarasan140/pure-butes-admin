import PropTypes from 'prop-types';
import React, { useState, useEffect } from 'react';

//material-ui
import { FormGroup, FormControlLabel, Checkbox, FormLabel, FormControl, Stack, Divider } from '@mui/material';

/**
 * Custom checkbox group
 */
const CheckboxGroup = ({ name = 'checkbox_group', label, options, value, onChange, direction = 'column', withDivider = false }) => {
    const [selected, setSelected] = useState(value || []);

    useEffect(() => {
        setSelected(value || []);
    }, [value]);

    const handleCheckboxChange = (e) => {
        const key = e.target.value;
        const updated = e.target.checked ? [...selected, key] : selected.filter((v) => v !== key);
        setSelected(updated);
        onChange(name, updated);
    };

    return (
        <FormControl component="fieldset">
            {label && <FormLabel component="legend">{label}</FormLabel>}
            <FormGroup>
                <Stack direction={direction} spacing={2}>
                    {options.map((option, idx) => (
                        <React.Fragment key={idx}>
                            {withDivider && idx !== 0 && (
                                <Divider variant="middle" textAlign="center"
                                    orientation={direction === 'row' ? 'vertical' : 'horizontal'}
                                    sx={{ marginTop: '6px !important', marginBottom: '6px !important', border: '1px solid #d1cbcbd9' }}
                                    flexItem
                                />
                            )}
                            <FormControlLabel
                                key={idx}
                                control={
                                    <Checkbox
                                        size="small"
                                        value={option.value}
                                        checked={selected.includes(option.value)}
                                        onChange={handleCheckboxChange}
                                    />
                                }
                                label={option.label}
                            />
                        </React.Fragment>
                    ))}
                </Stack>
            </FormGroup>
        </FormControl>
    );
};

CheckboxGroup.propTypes = {
    name: PropTypes.string,
    label: PropTypes.string,
    options: PropTypes.arrayOf(
        PropTypes.shape({
            label: PropTypes.string.isRequired,
            value: PropTypes.string.isRequired,
        })
    ).isRequired,
    value: PropTypes.arrayOf(PropTypes.string),
    onChange: PropTypes.func.isRequired,
    direction: PropTypes.oneOf(['column', 'row']),
    withDivider: PropTypes.bool,
};


export default CheckboxGroup