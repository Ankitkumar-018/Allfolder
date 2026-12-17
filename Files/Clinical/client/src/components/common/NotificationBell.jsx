import { useState } from 'react';
import { IconButton, Badge, Menu, MenuItem, Typography, Box, Divider } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { notificationService } from '../../services/notificationService.js';

const NotificationBell = () => {
  const [anchorEl, setAnchorEl] = useState(null);
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationService.list,
    refetchInterval: 30000,
  });

  const markRead = useMutation({
    mutationFn: notificationService.markRead,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const notifications = data?.notifications || [];
  const unreadCount = data?.unreadCount || 0;

  return (
    <>
      <IconButton color="inherit" onClick={(e) => setAnchorEl(e.currentTarget)}>
        <Badge badgeContent={unreadCount} color="error">
          <NotificationsIcon />
        </Badge>
      </IconButton>
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)} PaperProps={{ sx: { width: 340, maxHeight: 420 } }}>
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="subtitle1" fontWeight={700}>
            Notifications
          </Typography>
        </Box>
        <Divider />
        {notifications.length === 0 && (
          <MenuItem disabled>
            <Typography color="text.secondary">No notifications yet</Typography>
          </MenuItem>
        )}
        {notifications.map((n) => (
          <MenuItem
            key={n._id}
            onClick={() => !n.isRead && markRead.mutate(n._id)}
            sx={{ whiteSpace: 'normal', alignItems: 'flex-start', bgcolor: n.isRead ? 'transparent' : 'action.hover' }}
          >
            <Box>
              <Typography variant="body2" fontWeight={600}>
                {n.title}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="block">
                {n.message}
              </Typography>
              <Typography variant="caption" color="text.disabled">
                {dayjs(n.createdAt).format('MMM D, h:mm A')}
              </Typography>
            </Box>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default NotificationBell;
