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
      <Box
        component="a"
        href="#main-content"
        sx={{
          position: 'absolute', left: -9999, zIndex: 2000, p: 1, bgcolor: 'background.paper',
          '&:focus': { left: 8, top: 8 },
        }}
      >
        Skip to content
      </Box>
      <AppBar position="static">
        <Toolbar
          component="nav"
          aria-label="Main navigation"
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr 1fr', sm: 'repeat(4, max-content)' },
            gap: 1,
            py: 1,
          }}
        >
          {links.map((link) => (
            <Button
              key={link.to}
              component={NavLink}
              to={link.to}
              end
              color="inherit"
              sx={{
                minHeight: 44,
                '&.active': { textDecoration: 'underline', textUnderlineOffset: 6 },
                '&.Mui-focusVisible': { outline: '2px solid white' },
              }}
            >
              {link.label}
            </Button>
          ))}
        </Toolbar>
      </AppBar>
      <Container component="main" id="main-content" tabIndex={-1} maxWidth="md">
        <Box sx={{ py: { xs: 2, sm: 4 } }}>
          <Outlet />
        </Box>
      </Container>
    </>
  )
}