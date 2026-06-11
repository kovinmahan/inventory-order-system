import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Box, Users, ShoppingCart, BarChart3 } from 'lucide-react';

export default function Navbar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>IMS Pro</h1>
        <span>Inventory & Orders</span>
      </div>
      <nav className="sidebar-nav">
        <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`} end>
          <LayoutDashboard className="nav-icon" />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/products" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <Box className="nav-icon" />
          <span>Products</span>
        </NavLink>
        <NavLink to="/customers" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <Users className="nav-icon" />
          <span>Customers</span>
        </NavLink>
        <NavLink to="/orders" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <ShoppingCart className="nav-icon" />
          <span>Orders</span>
        </NavLink>
        <NavLink to="/inventory" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          <BarChart3 className="nav-icon" />
          <span>Inventory Status</span>
        </NavLink>
      </nav>
    </aside>
  );
}
