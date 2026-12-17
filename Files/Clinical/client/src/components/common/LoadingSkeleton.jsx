import { Skeleton, Stack } from '@mui/material';

const LoadingSkeleton = ({ rows = 5, height = 52 }) => (
  <Stack spacing={1.25}>
    {Array.from({ length: rows }).map((_, i) => (
      <Skeleton key={i} variant="rounded" height={height} animation="wave" />
    ))}
  </Stack>
);

export default LoadingSkeleton;
