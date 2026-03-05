import { Box, Typography, Avatar, Chip } from '@mui/material';
import { Inventory2Outlined } from '@mui/icons-material';

const CategoryCard = ({ name, image, productCount, onClick }) => {
  return (
    <Box
      onClick={onClick}
      sx={{
        display: 'flex',
        alignItems: 'center',
        py: 1.5,
        px: 0.5,
        cursor: 'pointer',
        borderRadius: 1.5,
        transition: 'all 0.2s ease',
        '&:hover': {
          transform: 'translateX(4px)',
          '& .category-avatar': {
            transform: 'scale(1.05)',
            boxShadow: '0 1px 1px rgba(16, 185, 129, 0.11)'
          },
          '& .category-name': {
            color: '#10b981'
          }
        }
      }}
    >
      {/* Category Image/Avatar */}
      <Avatar
        src={image}
        variant="rounded"
        className="category-avatar"
        sx={{
          width: 48,
          height: 48,
          mr: 2,
          transition: 'all 0.2s ease'
        }}
      >
        {!image && <Inventory2Outlined sx={{ color: '#10b981', fontSize: 24 }} />}
      </Avatar>

      {/* Category Name */}
      <Box sx={{ flex: 1, minWidth: 0, mr: 2 }}>
        <Typography
          className="category-name"
          fontWeight={600}
          fontSize="0.95rem"
          sx={{
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            transition: 'color 0.2s ease',
            lineHeight: 1.4
          }}
        >
          {name}
        </Typography>
        <Typography
          variant="caption"
          sx={{
            color: 'text.secondary',
            fontSize: '0.75rem',
            display: 'block',
            mt: 0.25
          }}
        >
          Category
        </Typography>
      </Box>

      {/* Product Count Badge */}
      <Chip
        label={productCount}
        size="small"
        sx={{
          bgcolor: 'rgba(16, 185, 129, 0.12)',
          color: '#10b981',
          fontWeight: 700,
          fontSize: '0.75rem',
          height: 28,
          minWidth: 50,
          '& .MuiChip-label': {
            px: 1.5
          }
        }}
      />
    </Box>
  );
};

export default CategoryCard;
