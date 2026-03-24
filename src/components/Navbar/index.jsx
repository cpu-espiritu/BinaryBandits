import React, { useState } from 'react';
import {
  Nav, NavContainer, NavLogo, MobileIconButton,
  NavMenu, NavItem, NavLinkStyled, SignOutButton
} from './navbarElements';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const { isModerator, signOut } = useAuth();

  const toggle = () => setIsOpen(o => !o);
  const closeMenu = () => setIsOpen(false);

  const handleLogout = async () => {
    try {
      await signOut();
    } finally {
      navigate('/', { replace: true });
    }
  };

  return (
    <Nav role="navigation" aria-label="Primary">
      <NavContainer>
        <NavLogo to="/report" onClick={closeMenu} aria-label="Home"></NavLogo>
        <MobileIconButton onClick={toggle} aria-expanded={isOpen} aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}>
          <span aria-hidden="true">{isOpen ? '✕' : '☰'}</span>
        </MobileIconButton>
        <NavMenu data-open={isOpen}>
          <NavItem>
            <NavLinkStyled to="/map" onClick={closeMenu}>Map</NavLinkStyled>
          </NavItem>
          <NavItem>
            <NavLinkStyled to="/userProfile" onClick={closeMenu}>User Profile</NavLinkStyled>
          </NavItem>
          <NavItem>                       
            <NavLinkStyled to="/report" onClick={closeMenu}>Reports</NavLinkStyled>
          </NavItem>
          {isModerator && (
            <NavItem>
              <NavLinkStyled to="/moderation" onClick={closeMenu}>Moderation</NavLinkStyled>
            </NavItem>
          )}
          {isModerator && (
            <NavItem>
              <NavLinkStyled to="/moderatorMap" onClick={closeMenu}>Moderator Map</NavLinkStyled>
            </NavItem>
          )}
          <NavItem>
            <NavLinkStyled to="/notification" onClick={closeMenu}>Notification</NavLinkStyled>
          </NavItem>
          <NavItem>
            <SignOutButton onClick={handleLogout}>Log Out</SignOutButton>
          </NavItem>
        </NavMenu>
      </NavContainer>
    </Nav>
  );
}
