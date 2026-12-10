import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useSidebar } from '../../context/SidebarContext'
import { useTheme } from '../../context/ThemeContext'
import {
  LayoutDashboard, Monitor, AppWindow, ShieldCheck, ShieldOff,
  Usb, Globe, Lock, Shield, ScanSearch, FolderSearch, RotateCcw,
  ChevronRight, ChevronLeft, LogOut, Settings,
  ClipboardMinus,
  Eye,
  ChartPie,
  FileLock,
  Printer,
  SquarePlus,
  UserCog,
  ShieldCogCorner,
  MonitorCheck,
  ChartNoAxesCombined,
  PackageMinus,
  PackagePlus,
  Network,
} from 'lucide-react'

// Define navigation with role-based access

const NAV = [
  {
    label: 'Dashboards',
    icon: ChartNoAxesCombined,
    path: '/dashboard',
    roles: ['admin', 'superadmin']
    // no scope = everyone with role can see it
  },

  {
    label: 'View Devices',
    icon: Monitor,
    path: '/devices',
    roles: ['admin', 'superadmin'],
    scope: '/devices',
  },
  
  {
    label: 'OS Dashboard',
    icon: Network,
    path: '/OSDashboard',
    scope: '/OSDashboard',
  },

  {
    label: 'Application Control',
    icon: AppWindow,
    scope: '/app-control',
    children: [
      {
        label: 'Manage Mode',
        icon: Settings,
        path: '/ApplicationControl',
      },
      {
        label: 'View Application',
        icon: Eye,
        path: '/ViewApplication',
      },
      {
        label: 'Manage Blacklisted',
        icon: PackagePlus,
        path: '/ManageBlackListed',
      },
      {
        label: 'Manage Whitelisted',
        icon: PackageMinus,
        path: '/ManageWhitelisted',
      },
    ],
  },

//  {
//     label: 'Devicee',
//     icon: AppWindow,
//     scope: '/MacDashboard',
//     children: [
//       {
//         label: 'Mac Dashb',
//         icon: AppWindow,
//         path: '/Devicepolicy',
//       },]},


  {
    
 label: 'USB Control',
    icon: Usb,
    scope: '/usb',
    children: [
      // {
      //   label: 'USB Protection',
      //   icon: Usb,
      //   path: '/usb', 
      // },
      {
        label: 'USB Encryption',
        icon: FileLock,
        path: '/UsbEncryption', 
      },

    {
      label: 'Usb Whitelisting',
      icon: Settings,
      path: '/USBExtra',
      scope: '/usb',
    },


    ],
} ,
  {
    label: 'Website Control',
    icon: Globe,
    path: '/web',
    scope: '/web',
  },

  {
    label: 'Printer Control',
    icon: Printer,
    path: '/PrinterControl',
    scope: '/printercontrol',
  },

  {
    label: 'Data Classification',
    icon: ScanSearch,
    path: '/DataClassification',
    scope: '/dataclassification',
  },

  {
    label: 'Drive Control',
    icon: FolderSearch,
    path: '/DriveControl',
    scope: '/drivecontrol',
  },

  {
    label: 'Security Policy',
    icon: ShieldCogCorner,
    scope: '/networkpolicy',
    children: [
      {
        label: 'Create Security Policy',
        icon: SquarePlus,
        path: '/NetworkPolicy',
      },
      {
        label: 'Apply Security Policy',
        icon: MonitorCheck,
        path: '/ApplyNetworkPolicy',
      },
      {
        label: 'Active Policy',
        icon: Eye,
        path: '/ActivePolicy',
      },
    ],
  },


  // {
  //   label: 'OS Dashboard',
  //   icon: Network,
  //   path: '/OSDashboard',
  //   scope: '/OSDashboard',
  // },

  {
    label: 'Self Protection',
    icon: ShieldCheck,
    path: '/SelfProtection',
    scope: '/SelfProtection',
  },


  
  // {
  //   label: 'USB Encryption',
  //   icon: Usb,
  //   path: '/UsbEncryption',
  //   scope: '/UsbEncryption',
  // },
]

const ACTIVE = 'bg-[#7094ff] text-white shadow-lg shadow-[#7094ff]/20'
const INACTIVE = `
  text-[#888] hover:text-[#e0e0e0]
  hover:bg-white/[0.06]
  dark:text-[#888] dark:hover:text-[#e0e0e0] dark:hover:bg-white/[0.06]
`

// Helper function to check if user has access
const hasAccess = (userRole, itemRoles) => {
  if (!itemRoles) return true // If no roles specified, everyone can see
  return itemRoles.includes(userRole)
}

const hasScopeAccess = (userScope, requiredScope) => {
  if (!requiredScope) return true

  return userScope.includes(requiredScope.toLowerCase())
}

function NavItem({ item, collapsed, userRole, userScope }) {
  const Icon = item.icon
  const { isDark } = useTheme()
  const [open, setOpen] = useState(false)

  // Check if user has access to this item
  if (!hasAccess(userRole, item.roles)) {
    return null
  }

  if (!hasScopeAccess(userScope, item.scope)) {
    return null
  }

  // Parent menu with children
  if (item.children) {
    // Filter children based on role
    const accessibleChildren = item.children.filter(child =>
      hasAccess(userRole, child.roles) &&
      hasScopeAccess(userScope, child.scope || item.scope)
    )

    if (accessibleChildren.length === 0) {
      return null // Hide parent if no accessible children
    }

    return (
      // `group` lives on the wrapper so hovering the icon reveals the flyout
      <div className="mx-2 relative group">
        <button
          onClick={() => setOpen(!open)}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl
                     text-[13px] font-medium text-[#888]
                     hover:text-[#e0e0e0] hover:bg-white/[0.06]"
        >
          <div className="flex items-center gap-3">
            <Icon size={16} />
            {!collapsed && <span>{item.label}</span>}
          </div>

          {!collapsed && (
            <ChevronRight
              size={14}
              className={`transition-transform ${open ? 'rotate-90' : ''}`}
            />
          )}
        </button>

        {/* Collapsed: hover flyout showing title + sub-items */}
        {collapsed && (
          <div
            className="absolute left-full top-0 pl-3 z-[200]
                       invisible opacity-0 -translate-x-1
                       group-hover:visible group-hover:opacity-100 group-hover:translate-x-0
                       transition-all duration-150 ease-out"
          >
            <div
              className={`min-w-[190px] rounded-xl border shadow-xl p-1.5 ${
                isDark
                  ? 'bg-[#020617] border-white/[0.07]'
                  : 'bg-[#f0f4f7] border-slate-200'
              }`}
            >
              <p
                className={`px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                  isDark ? 'text-[#888]' : 'text-slate-400'
                }`}
              >
                {item.label}
              </p>

              {accessibleChildren.map((child) => {
                const ChildIcon = child.icon

                return (
                  <NavLink
                    key={child.label}
                    to={child.path}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[12px] font-medium whitespace-nowrap
                      ${
                        isActive
                          ? 'bg-[#7094ff] text-white'
                          : isDark
                          ? 'text-[#bbb] hover:text-white hover:bg-white/[0.08]'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`
                    }
                  >
                    <ChildIcon size={13} />
                    <span>{child.label.trim()}</span>
                  </NavLink>
                )
              })}
            </div>
          </div>
        )}

        {/* Expanded: normal dropdown */}
        {!collapsed && open && (
          <div className="ml-6 mt-1 flex flex-col gap-1">
            {accessibleChildren.map((child) => {
              const ChildIcon = child.icon

              return (
                <NavLink
                  key={child.label}
                  to={child.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2 rounded-lg text-[13px]
                    ${
                      isActive
                        ? 'bg-[#7094ff] text-white'
                        : 'text-[#888] hover:text-[#e0e0e0] hover:bg-white/[0.06]'
                    }`
                  }
                >
                  <ChildIcon size={14} />
                  <span>{child.label.trim()}</span>
                </NavLink>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  // Normal menu item
  return (
    <NavLink
      to={item.path}
      className={({ isActive }) =>
        `relative group flex items-center gap-3 ml-2 mr-5 px-3 py-2 rounded-xl
        text-[13px] font-medium transition-all duration-200
        ${isActive ? ACTIVE : INACTIVE}`
      }
    >
      <Icon size={16} />
      {!collapsed && <span>{item.label}</span>}

      {/* Tooltip when collapsed */}
      {collapsed && (
        <span className="pointer-events-none absolute left-full ml-3 z-[200]
                         flex items-center gap-1.5 px-2.5 py-1 rounded-lg
                         text-[12px] font-semibold whitespace-nowrap
                         opacity-0 -translate-x-1 scale-95
                         group-hover:opacity-100 group-hover:translate-x-0 group-hover:scale-100
                         transition-all duration-150 ease-out shadow-xl
                         bg-[#2a2a2a] text-[#e0e0e0] border border-white/[0.08]">
          <span className="w-1.5 h-1.5 rounded-full flex-shrink-0 bg-[#555]" />
          {item.label}
        </span>
      )}
    </NavLink>
  )
}

function FooterBtn({ icon: Icon, label, collapsed, onClick, danger }) {
  return (
    <button
      onClick={onClick}
      className={`
        relative group flex items-center gap-3 rounded-xl text-[13px]
        transition-all duration-200
        ${collapsed ? 'justify-center w-10 mx-auto px-0 py-2' : 'w-[calc(100%-16px)] mx-2 px-3 py-2'}
        ${danger
          ? 'text-[#888] hover:text-rose-400 hover:bg-rose-500/10'
          : 'text-[#888] hover:text-[#e0e0e0] hover:bg-white/[0.06]'}
      `}
    >
      <Icon size={15} className="flex-shrink-0" />
      <span className={`nav-label ${collapsed ? 'nav-label-hidden' : 'nav-label-visible'}`}>
        {label}
      </span>
      {collapsed && (
        <span className="
          pointer-events-none absolute left-full ml-3 z-[200]
          flex items-center gap-1.5 px-2.5 py-1 rounded-lg
          text-[12px] font-semibold whitespace-nowrap
          opacity-0 -translate-x-1 scale-95
          group-hover:opacity-100 group-hover:translate-x-0 group-hover:scale-100
          transition-all duration-150 ease-out shadow-xl
          bg-[#2a2a2a] text-[#e0e0e0] border border-white/[0.08]
        ">
          <span className="w-1.5 h-1.5 rounded-full flex-shrink-0 bg-[#555]" />
          {label}
        </span>
      )}
    </button>
  )
}

export default function Sidebar() {
  const { collapsed, toggle } = useSidebar()
  const { user, logout } = useAuth()
  const { isDark } = useTheme()
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      await logout()
    } finally {
      navigate('/login', { replace: true })
    }
  }

  const userRole = user?.role?.toLowerCase() || 'admin'
  const userScope = user?.scope
    ?.split(',')
    .map(scope => scope.trim().toLowerCase())
    .filter(Boolean) || []

  return (
    <aside
      className={`
        fixed left-0 top-14 bottom-0 z-40 flex flex-col
        border-r sidebar-transition pt-8
        ${collapsed ? 'sidebar-collapsed' : 'sidebar-expanded'}
      `}
      style={{
        backgroundColor: isDark ? '#020617' : '#f0f4f7',
        borderColor: isDark ? 'rgba(255,255,255,0.07)' : '#e2e8f0',
        overflow: collapsed ? 'visible' : 'hidden',
      }}
    >
      {/* Nav */}
      <nav
        className="flex-1 py-3 flex flex-col gap-0.5"
        style={{ overflowY: 'auto', overflow: 'visible' }}
      >
        {NAV.map(item => (
          <NavItem
            key={item.label}
            item={item}
            collapsed={collapsed}
            userRole={userRole}
            userScope={userScope}
          />
        ))}
      </nav>

      <div className={`
        flex flex-shrink-0 h-10 border-b
        ${isDark ? 'border-white/[0.06]' : 'border-slate-200'}
        ${collapsed ? 'justify-center items-center' : 'items-center px-3'}
      `}>
        {collapsed ? (
          <button
            onClick={toggle}
            title="Expand sidebar"
            className="w-8 h-8 rounded-lg flex items-center justify-center
                       text-[#666] hover:text-[#ccc] hover:bg-white/[0.08]
                       transition-all duration-150"
          >
            <ChevronRight size={14} />
          </button>
        ) : (
          <button
            onClick={toggle}
            title="Collapse sidebar"
            className="ml-auto w-8 h-8 rounded-lg flex items-center justify-center
                       text-[#666] hover:text-[#ccc] hover:bg-white/[0.08]
                       transition-all duration-150"
          >
            <ChevronLeft size={14} />
          </button>
        )}
      </div>

      {/* Divider */}
      <div className={`mx-3 border-t ${isDark ? 'border-white/[0.06]' : 'border-slate-200'}`} />

      {/* Footer */}
      <div className="flex-shrink-0 py-2">
        {userScope.includes('/reports') && (
          <FooterBtn
            icon={ClipboardMinus}
            label="Reports"
            collapsed={collapsed}
            onClick={() => navigate('/reports')}
          />
        )}

        {userScope.includes('/setting') && (
          <FooterBtn
            icon={UserCog}
            label="Settings"
            collapsed={collapsed}
            onClick={() => navigate('/Setting')}
          />
        )}

        <FooterBtn
          icon={LogOut}
          label="Logout"
          collapsed={collapsed}
          onClick={handleLogout}
          danger
        />

        {!collapsed && user && (
          <div className={`mx-2 mt-2 px-3 py-2 rounded-xl flex items-center gap-2.5 border
                           ${isDark
              ? 'bg-white/[0.04] border-white/[0.07]'
              : 'bg-slate-50 border-slate-200'}`}>
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#7094ff] to-cyan-500
                            flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {user.username?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className={`text-xs font-semibold truncate
                             ${isDark ? 'text-[#e0e0e0]' : 'text-slate-800'}`}>
                {user.username || 'User'}
              </p>
              <p className={`text-[10px] uppercase tracking-wider
                             ${isDark ? 'text-[#555]' : 'text-slate-400'}`}>
                {user.role || 'Admin'}
              </p>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}

