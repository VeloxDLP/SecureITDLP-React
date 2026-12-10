/**
 * dashboardService.js
 * -------------------
 * All dashboard data fetching. Each method returns
 * the data payload directly (not the Axios response wrapper),
 * so components and hooks get clean data with no unwrapping.
 */

import axiosInstance from '../api/axiosInstance'
import { API_ENDPOINTS } from '../constants/api'
import { normaliseError } from '../utils/apiError'

// ── Mock flag ────────────────────────────────────────────────────
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

const mockDelay = (ms = 400) => new Promise(r => setTimeout(r, ms))

// ── Mock data ────────────────────────────────────────────────────
const MOCK = {
  stats: {
    totalEndpoints:    7,
    connectedEndpoints:3,
    detectedMalware:   30,
    latestSignature:   27999,
    quarantinedFiles:  31,
    deletedFiles:      4,
    heldFiles:         12,
    upToDatePct:       23,
    criticalEndpoints: 9,
    iocBlockedApps:    1,
    activeScans:       2,
  },
  threatTrend: [
    { day: 'Mon', threats: 14, blocked: 12, cleaned: 9  },
    { day: 'Tue', threats: 22, blocked: 20, cleaned: 17 },
    { day: 'Wed', threats: 18, blocked: 17, cleaned: 15 },
    { day: 'Thu', threats: 31, blocked: 28, cleaned: 22 },
    { day: 'Fri', threats: 26, blocked: 24, cleaned: 20 },
    { day: 'Sat', threats: 9,  blocked: 9,  cleaned: 8  },
    { day: 'Sun', threats: 12, blocked: 11, cleaned: 10 },
  ],
  recentAttacks: [
    { id: 1, name: 'Win.Virus.Expiro-10015928-0', host: 'DESKTOP-VM8O1CP', branch: 'ISRO',   status: 'Quarantined', time: '5/11 7:34 PM',  severity: 'danger'  },
    { id: 2, name: 'Trojan.GenericKD.47291823',   host: 'DESKTOP-KJ9X2M',  branch: 'Mumbai', status: 'Deleted',     time: '5/11 3:12 PM',  severity: 'danger'  },
    { id: 3, name: 'Win.Adware.Amonetize-9811',   host: 'LAPTOP-PR3T5N',   branch: 'Delhi',  status: 'Quarantined', time: '5/10 11:45 AM', severity: 'warning' },
    { id: 4, name: 'PUA.Win.Packer.Upx-45',       host: 'DESKTOP-LK0P2C',  branch: 'Pune',   status: 'Detected',    time: '5/10 9:20 AM',  severity: 'info'    },
    { id: 5, name: 'Win.Trojan.Kovter-6701234-0',  host: 'LAPTOP-XD9M2P',  branch: 'ISRO',   status: 'Cleaned',     time: '5/9 4:15 PM',   severity: 'success' },
  ],
  deviceStatus: {
    os: [
      { name: 'Win 11 Pro',  value: 3, color: '#3b82f6' },
      { name: 'Win 10 Ent',  value: 1, color: '#06b6d4' },
      { name: 'Win 10 Pro',  value: 2, color: '#f59e0b' },
      { name: 'Win Server',  value: 1, color: '#8b5cf6' },
    ],
    connectivity: [
      { name: 'Up',   value: 3, color: '#10b981' },
      { name: 'Down', value: 4, color: '#ef4444' },
    ],
  },
  signatures: [
    { label: '3+ Behind',  count: 9, color: '#ef4444', pct: 69 },
    { label: '2 Behind',   count: 1, color: '#f59e0b', pct: 8  },
    { label: '1 Behind',   count: 0, color: '#3b82f6', pct: 0  },
    { label: 'Up to Date', count: 3, color: '#10b981', pct: 23 },
  ],
  branches: [
    { branch: 'ISRO',   endpoints: 3, threats: 12, status: 'At Risk'  },
    { branch: 'Mumbai', endpoints: 2, threats: 4,  status: 'Moderate' },
    { branch: 'Delhi',  endpoints: 1, threats: 8,  status: 'At Risk'  },
    { branch: 'Pune',   endpoints: 1, threats: 2,  status: 'Safe'     },
  ],
}

// ── Service methods ───────────────────────────────────────────────
export const dashboardService = {
  getStats: async () => {
    try {
      if (USE_MOCK) {
        await mockDelay();
        return MOCK.stats;
      }
      const { data } = await axiosInstance.get(API_ENDPOINTS.DASHBOARD.STATS);
      return data;
    } catch (err) {
      throw normaliseError(err);
    }
  },

  getThreatTrend: async () => {
    try {
      if (USE_MOCK) {
        await mockDelay();
        return MOCK.threatTrend;
      }
      const { data } = await axiosInstance.get(
        API_ENDPOINTS.DASHBOARD.THREAT_TREND,
      );
      return data;
    } catch (err) {
      throw normaliseError(err);
    }
  },

  getRecentAttacks: async () => {
    try {
      if (USE_MOCK) {
        await mockDelay();
        return MOCK.recentAttacks;
      }
      const { data } = await axiosInstance.get(
        API_ENDPOINTS.DASHBOARD.RECENT_ATTACKS,
      );
      return data;
    } catch (err) {
      throw normaliseError(err);
    }
  },

  getDeviceStatus: async () => {
    try {
      if (USE_MOCK) {
        await mockDelay();
        return MOCK.deviceStatus;
      }
      const { data } = await axiosInstance.get(
        API_ENDPOINTS.DASHBOARD.DEVICE_STATUS,
      );
      return data;
    } catch (err) {
      throw normaliseError(err);
    }
  },

  getSignatureInfo: async () => {
    try {
      if (USE_MOCK) {
        await mockDelay();
        return MOCK.signatures;
      }
      const { data } = await axiosInstance.get(
        API_ENDPOINTS.DASHBOARD.SIGNATURE_INFO,
      );
      return data;
    } catch (err) {
      throw normaliseError(err);
    }
  },

  getBranchStatus: async () => {
    try {
      if (USE_MOCK) {
        await mockDelay();
        return MOCK.branches;
      }
      const { data } = await axiosInstance.get(
        API_ENDPOINTS.DASHBOARD.BRANCH_STATUS,
      );
      return data;
    } catch (err) {
      throw normaliseError(err);
    }
  },

getEndpointStatus: async (os) => {
  const { data } = await axiosInstance.get(
    `${API_ENDPOINTS.DASHBOARD.ENDPOINT_STATUS}/${encodeURIComponent(os)}`
  );

  return data;
},

  getFileTypeIncident: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.DASHBOARD.FILE_TYPE_INCIDENT,
    );

    return data;
  },



  getTodaysFileUploadIncidents: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.DASHBOARD.FILE_UPLOAD,
    );

    return data;
  },

  getClipboardIncidents: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.DASHBOARD.CLIPBOARD_INCIDENT,
    );

    return data;
  },

  getPrinterIncidents: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.DASHBOARD.PRINTER_INCIDENT,
    );

    return data;
  },

  getPrinterModalIncident: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.DASHBOARD.PRINTER_MODALINCIDENT,
    );

    return data;
  },

  getIncidentsByChannel: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.DASHBOARD.INCIDENT_BY_CHANNEL,
    );

    return data;
  },

  getMailIncident: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.DASHBOARD.MAIL_INCIDENT,
    );

    return data;
  },

  getOrganizationIncident: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.DASHBOARD.ORGANIZATION_INCIDENT,
    );

    return data;
  },

  getLatestIncident: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.DASHBOARD.LATEST_INCIDENT,
    );

    return data;
  },

  getPreventedApplication: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.DASHBOARD.PREVENTED_APPLICATION,
    );

    return data;
  },
getViewDevice: async (os) => {
  const { data } = await axiosInstance.get(
    `${API_ENDPOINTS.DASHBOARD.VIEW_DEVICE}/${encodeURIComponent(os)}`
  );

  return data;
},


getOrganisationIncident: async (timeSlot) => {
  const { data } = await axiosInstance.post(
    `${API_ENDPOINTS.DASHBOARD.ORGANISATION_INCIDENT}/${encodeURIComponent(timeSlot)}`
  );

  return data;
},

  getLivePolicyStatus: async (eventIds) => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.VIEWDEVICE.GET_LIVE_POLICY_STATUS,
      {
        params: { eventIds },
      },
    );
    return data;
  },

  getBranch: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.VIEWDEVICE.GET_BRANCH,
    );

    return data;
  },

  getModeAcess: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.VIEWDEVICE.GET_MODEACESS,
    );

    return data;
  },

  getdevicedetail: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.VIEWDEVICE.GET_DEVICEDETAIL,
    );

    return data;
  },

  getdevicename: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.VIEWDEVICE.GET_DEVICENAME,
    );
    return data;
  },

  //[USB API]
  getUSBPolicies: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.USB_Policy.USB_Policy,
    );
    return data;
  },

  getSelf_protection_Policies: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.SELF_PROTECTION.GET_SELF_PROTECTION_POLICY,
    );
    return data;
  },

  // [Drive API]
  getDrivePolicies: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.Drive_Control.Drive_Policy,
    );
    return data;
  },

  addDrivePolicy: async (requestData) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.Drive_Control.ADD_DRIVE_POLICY,
      requestData,
    );
    return data;
  },

  //[Printer API]

  getPrinterPolicies: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.PRINTER_CONTROL.ALL_PRINTER_POLICIES,
    );
    return data;
  },

  addPrinterPolicy: async (requestData) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.PRINTER_CONTROL.ADD_PRINTER_POLICY,
      requestData,
    );
    return data;
  },

  addUSBPolicy: async (requestData) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.USB_Policy.ADD_USB_POLICY,
      requestData,
    );
    return data;
  },

   addUSBEncryptionPolicy: async (requestData) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.USB_Policy.ADD_USB_ENCRYPTION_POLICY,
      requestData,
    );
    return data;
  },

  addSelfProtectionPolicy: async (requestData) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.SELF_PROTECTION.ADD_SELF_PROTECTION_POLICY,
      requestData,
    );
    return data;
  },

  //[Post APIS]//

  CreateApplicationUser: async (UserData) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.AUTH.SIGNUP,
      UserData,
    );
    return data;
  },

  GetApplicationUser: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.AUTH.APPLICATIONUSERS,
    );
    return data;
  },
  updateUserscope: async (requestData) => {
    const { data } = await axiosInstance.put(
      API_ENDPOINTS.AUTH.UPDATE_USER_SCOPE,
      requestData,
    );
    return data;
  },
  GetReports: async (UserData) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.REPORTS.GET_REPORTS,
      UserData,
    );
    return data;
  },

  getDevicesByBranch: async (branch) => {
    const { data } = await axiosInstance.get(
      `${API_ENDPOINTS.VIEWDEVICE.GET_DEVICES_ON_BRANCH}/${branch}`,
    );
    return data;
  },

getDevicesByBranch:async(branch)=>{
  const {data}=await axiosInstance.get(
    `${API_ENDPOINTS.VIEWDEVICE.GET_DEVICES_ON_BRANCH}/${branch}`,
  );
  return data;
},

getEventWiseModalData: async (eventType, osType) => {
  const { data } = await axiosInstance.get(
    `${API_ENDPOINTS.DASHBOARD.EVENT_WISE_MODAL_DATA}/${encodeURIComponent(eventType)}/${encodeURIComponent(osType)}`
  );

  return data;
},

getIncidentSummary: async (osType) => {
  const { data } = await axiosInstance.get(
    `${API_ENDPOINTS.DASHBOARD.INCIDENT_SUMMARY}/${encodeURIComponent(osType)}`
  );

  return data;
},

getIncidentByChannelModal: async (channel, osType) => {
  const { data } = await axiosInstance.post(
    `${API_ENDPOINTS.DASHBOARD.INCIDENT_BY_CHANNEL_MODAL}/${channel}/${encodeURIComponent(osType)}`
  );

  return data;
},

  getIncidentByFileTypeModal: async (filetype) => {
    const { data } = await axiosInstance.post(
      `${API_ENDPOINTS.DASHBOARD.INCIDENT_BY_FILE_TYPE}/${filetype}`,
    );

    return data;
  },

  getFileUploadModal: async (requestData) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.DASHBOARD.FILE_UPLOAD_MODAL,
      requestData,
    );
    return data;
  },

  getClipboardModal: async (date) => {
    const { data } = await axiosInstance.post(
      `${API_ENDPOINTS.DASHBOARD.CLIPBOARD_INCIDENT_MODAL}/${date}`,
    );

    return data;
  },

  getPreventedApplicationData: async (date) => {
    const { data } = await axiosInstance.post(
      `${API_ENDPOINTS.DASHBOARD.PREVENTED_APPLICATIONDATA}/${date}`,
    );

    return data;
  },

  getMailIncidentData: async (date) => {
    const { data } = await axiosInstance.post(
      `${API_ENDPOINTS.DASHBOARD.EMAIL_INCIDENT_DATA}/${date}`,
    );

    return data;
  },

  getApplicationPolicies: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.APPLICATION_CONTROL.APPLICATION_CONTROLDATA,
    );
    return data;
  },

getUsbBulkUploadDetails: async () => {
  const { data } = await axiosInstance.get(
    API_ENDPOINTS.USB_Policy.GET_USB_BULK_UPLOAD_DETAILS
  );
  return data;
},

addUsbBulkUpload: async (payload) => {
  const response = await axiosInstance.post(
    API_ENDPOINTS.USB_Policy.ADD_USB_BULK_UPLOAD,
    payload
  );
  return response.data;
},


  

  getApplicationCount: async (requestData) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.APPLICATION_CONTROL.VIEW_APPLICATION_COUNT,
      requestData,
    );
    return data;
  },


  getWebsiteViewPolicies: async () => {
    const { data } = await axiosInstance.get(
      "/WebsiteControl/WebsiteViewPolicies", 
    );
    return data;
  },

  setApplicationMode: async (requestData) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.APPLICATION_CONTROL.SET_MODE,
      requestData,
    );
    return data;
  },

  addWhitelistFromBlacklist: async (requestData) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.APPLICATION_CONTROL.WHITELIST_APPLICATION,
      requestData,
    );
    return data;
  },

   addBlacklistFromWhitelist : async (requestData) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.APPLICATION_CONTROL.BLACKLIST_APPLICATION,
      requestData,
    );
    return data;
  },

  getApplicationDetails: async (hostname) => {
    const { data } = await axiosInstance.get(
      `${API_ENDPOINTS.APPLICATION_CONTROL.VIEW_APPLICATION_DETAILS}/${encodeURIComponent(hostname)}`,
    );

    return data;
  },

  getApplicationBlacklisted: async (requestData) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.APPLICATION_CONTROL.APPLICATION_BLACKLISTED,
      requestData,
      {
        headers: { "Content-Type": "application/json" },
      },
    );
    return data;
  },

  //[Network policy API]

  saveNetworkPolicy: async (requestData) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.NETWORK_POLICY.SAVE_NEWTORK_POLICY,
      requestData,
    );
    return data;
  },

  deleteSelectedPolicy: async (policyName) => {
    const { data } = await axiosInstance.delete(
      `${API_ENDPOINTS.NETWORK_POLICY.DELETE_SELECTED_POLICY}/${encodeURIComponent(
        policyName,
      )}`,
    );
    return data;
  },

  ApplyNetworkPolicy: async (requestData) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.NETWORK_POLICY.APPLY_NETWORK_POLICY,
      requestData,
    );
    return data;
  },
  DeleteNetworkPolicy: async (requestData) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.NETWORK_POLICY.DELETE_NETWORK_POLICY,
      requestData,
    );
    return data;
  },
  
  getDeviceActivePolicy: async (computerName) => {
    const { data } = await axiosInstance.get(
      `${API_ENDPOINTS.DeviceActivePollicy.DEVICE_ACTIVE_POLICY}/${computerName}`,
    );

    return data;
  },

  getApplicationsByHost: async (devices) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.APPLICATION_CONTROL.APPLICATION_BY_HOST,
      {
        device: devices,
      },
    );

    return data;
  },

  //[Device Manger]
  ModifyClientBranch: async (requestData) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.VIEWDEVICE.CHANGE_DEVICE_BRANCH,
      requestData,
    );
    return data;
  },


  //[Website Control]
  saveNewWebsite: async (requestData) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.WEBSITE_CONTROL.SAVE_WEBSITE,
      requestData,
    );
    return data;
  },

  addWebsitePolicy: async (requestData) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.WEBSITE_CONTROL.ADD_WEBSITE_POLICY,
      requestData,
    );
    return data;
  },


  //[Device Policy Details API]
  getDeviceActivePolicy: async (computerName) => {
    const { data } = await axiosInstance.get(
      `${API_ENDPOINTS.DeviceActivePollicy.DEVICE_ACTIVE_POLICY}/${encodeURIComponent(computerName)}`,
    );

    return data;
  },

  //[Asset Inventory API]

  getHardwareDetailsByHost: async (hostName) => {
    const { data } = await axiosInstance.get(
      `${API_ENDPOINTS.ASSET_INVENTORY.HARDWARE_DETAILS}/${hostName}`,
    );

    return data;
  },

  getCpuRamDetailsByHost: async (hostName) => {
    const { data } = await axiosInstance.get(
      `${API_ENDPOINTS.ASSET_INVENTORY.CPU_RAM_DETAILS}/${encodeURIComponent(hostName)}`,
    );
    return data;
  },

  getOperatingSystemByHost: async (hostName) => {
    const { data } = await axiosInstance.get(
      `${API_ENDPOINTS.ASSET_INVENTORY.OS_INFO}/${hostName}`,
    );
    return data;
  },

  //  Drive Details 
  getDriveDetailsByHost: async (hostName) => {
    const { data } = await axiosInstance.get(
      `${API_ENDPOINTS.ASSET_INVENTORY.DRIVE_DETAILS}/${hostName}`,
    );
    return data;
  },

  getApplicationWhitelisted: async (requestData) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.APPLICATION_CONTROL.APPLICATION_WHITELISTED,
      requestData,
    );
    return data;
  },

  getAllNetworkPolicy: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.NETWORK_POLICY.GETNETWORKPOLICY,
    );
    return data;
  },

  getPolicyByName: async (policyName) => {
    const { data } = await axiosInstance.get(
      `${API_ENDPOINTS.NETWORK_POLICY.GETPOLICYBYNAME}/${encodeURIComponent(policyName)}`,
    );

    return data;
  },

  getActiveNetworkPolicy: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.NETWORK_POLICY.GETACTIVEDISTINCTPOLICY,
    );
    return data;
  },

  getTotalScannedFiles: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.DATA_CLASSIFICATION.TOTAL_SCANNED_FILES,
    );
    return data;
  },

  getLabelCounts: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.DATA_CLASSIFICATION.LABEL_COUNTS,
    );
    return data;
  },

  getClassificationFiles: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.DATA_CLASSIFICATION.MASTER,
    );
    return data;
  },

  getFilesByLabel: async (label) => {
    const { data } = await axiosInstance.get(
      `${API_ENDPOINTS.DATA_CLASSIFICATION.FILES_BY_LABEL}/${encodeURIComponent(label)}`,
    );
    return data;
  },

  getIpAddressesByBranchAndOs: async (requestData) => {
    const { data } = await axiosInstance.post(
      API_ENDPOINTS.VIEWDEVICE.IP_ADDRESSES_BY_BRANCH_AND_OS,
      requestData,
      { headers: { "Content-Type": "application/json" } },
    );
    return data;
  },

  getActivePolicyModal: async (policyName) => {
    const { data } = await axiosInstance.get(
      `${API_ENDPOINTS.NETWORK_POLICY.GETACTIVE_DISTINCTPOLICY_MODAL}/${encodeURIComponent(policyName)}`,
    );
    return data;
  },
  getExtensionCounts: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.DATA_CLASSIFICATION.EXTENSION_COUNTS,
    );
    return data;
  },

    getAllWebsites: async () => {
    const { data } = await axiosInstance.get(
      API_ENDPOINTS.WEBSITE_CONTROL.ALL_WEBSITES,
    );
    return data;
  },
  

  getFilesByExtension: async (extension) => {
    const { data } = await axiosInstance.get(
      `${API_ENDPOINTS.DATA_CLASSIFICATION.FILES_BY_EXTENSION}/${encodeURIComponent(extension)}`,
    );
    return data;
  },
};



