import { AppBar, Box, Button, Container, Toolbar } from '@mui/material'
import { NavLink, Outlet } from 'react-router-dom'

const links = [
  { to: '/', label: 'Converter' },
  { to: '/favorites', label: 'Favourites' },
  { to: '/history', label: 'History' },
  { to: '/settings', label: 'Settings' },
]

export default function AppLayout() {
  return (
    <>
      <AppBar position="static">
        <Toolbar component="nav" aria-label="Main navigation" sx={{ flexWrap: 'wrap', gap: 1 }}>
          {links.map((link) => (
            <Button
              key={link.to}
              component={NavLink}
              to={link.to}
              end
              color="inherit"
              sx={{ '&.active': { textDecoration: 'underline', textUnderlineOffset: 6 } }}
            >
              {link.label}
            </Button>
          ))}
        </Toolbar>
      </AppBar>
      <Container component="main" maxWidth="md">
        <Box sx={{ py: 4 }}>
          <Outlet />
        </Box>
      </Container>
    </>
  )
}