// Local storage management for persisting data

import {
  User,
  Agency,
  Client,
  MonitoringService,
  Mention,
  Alert,
  Keyword
} from './types';

const STORAGE_KEYS = {
  CURRENT_USER: 'smt_current_user',
  USERS: 'smt_users',
  AGENCIES: 'smt_agencies',
  CLIENTS: 'smt_clients',
  SERVICES: 'smt_services',
  KEYWORDS: 'smt_keywords',
  MENTIONS: 'smt_mentions',
  ALERTS: 'smt_alerts',
};

// Generic storage functions
function getFromStorage<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item, (key, value) => {
      // Parse Date strings back to Date objects
      if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}.\d{3}Z$/.test(value)) {
        return new Date(value);
      }
      return value;
    }) : defaultValue;
  } catch (error) {
    console.error(`Error reading ${key} from storage:`, error);
    return defaultValue;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error saving ${key} to storage:`, error);
  }
}

// Current User
export function getCurrentUser(): User | null {
  return getFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null);
}

export function setCurrentUser(user: User | null): void {
  saveToStorage(STORAGE_KEYS.CURRENT_USER, user);
}

// Users
export function getAllUsers(): User[] {
  return getFromStorage<User[]>(STORAGE_KEYS.USERS, []);
}

export function saveUser(user: User): void {
  const users = getAllUsers();
  const index = users.findIndex(u => u.id === user.id);
  
  if (index >= 0) {
    users[index] = user;
  } else {
    users.push(user);
  }
  
  saveToStorage(STORAGE_KEYS.USERS, users);
}

export function getUserById(id: string): User | undefined {
  return getAllUsers().find(u => u.id === id);
}

// Agencies
export function getAllAgencies(): Agency[] {
  return getFromStorage<Agency[]>(STORAGE_KEYS.AGENCIES, []);
}

export function saveAgency(agency: Agency): void {
  const agencies = getAllAgencies();
  const index = agencies.findIndex(a => a.id === agency.id);
  
  if (index >= 0) {
    agencies[index] = agency;
  } else {
    agencies.push(agency);
  }
  
  saveToStorage(STORAGE_KEYS.AGENCIES, agencies);
}

export function getAgencyById(id: string): Agency | undefined {
  return getAllAgencies().find(a => a.id === id);
}

// Clients
export function getAllClients(): Client[] {
  return getFromStorage<Client[]>(STORAGE_KEYS.CLIENTS, []);
}

export function getClientsByAgency(agencyId: string): Client[] {
  return getAllClients().filter(c => c.agencyId === agencyId);
}

export function saveClient(client: Client): void {
  const clients = getAllClients();
  const index = clients.findIndex(c => c.id === client.id);
  
  if (index >= 0) {
    clients[index] = client;
  } else {
    clients.push(client);
  }
  
  saveToStorage(STORAGE_KEYS.CLIENTS, clients);
}

export function getClientById(id: string): Client | undefined {
  return getAllClients().find(c => c.id === id);
}

export function deleteClient(id: string): void {
  const clients = getAllClients().filter(c => c.id !== id);
  saveToStorage(STORAGE_KEYS.CLIENTS, clients);
}

// Services
export function getAllServices(): MonitoringService[] {
  return getFromStorage<MonitoringService[]>(STORAGE_KEYS.SERVICES, []);
}

export function getServicesByUser(userId: string): MonitoringService[] {
  return getAllServices().filter(s => s.userId === userId);
}

export function getServicesByClient(clientId: string): MonitoringService[] {
  return getAllServices().filter(s => s.clientId === clientId);
}

export function getServicesByAgency(agencyId: string): MonitoringService[] {
  return getAllServices().filter(s => s.agencyId === agencyId);
}

export function saveService(service: MonitoringService): void {
  const services = getAllServices();
  const index = services.findIndex(s => s.id === service.id);
  
  if (index >= 0) {
    services[index] = service;
  } else {
    services.push(service);
  }
  
  saveToStorage(STORAGE_KEYS.SERVICES, services);
}

export function getServiceById(id: string): MonitoringService | undefined {
  return getAllServices().find(s => s.id === id);
}

export function deleteService(id: string): void {
  const services = getAllServices().filter(s => s.id !== id);
  saveToStorage(STORAGE_KEYS.SERVICES, services);
  
  // Also delete related mentions and keywords
  const mentions = getAllMentions().filter(m => m.serviceId !== id);
  saveToStorage(STORAGE_KEYS.MENTIONS, mentions);
  
  const keywords = getAllKeywords().filter(k => k.serviceId !== id);
  saveToStorage(STORAGE_KEYS.KEYWORDS, keywords);
}

// Keywords
export function getAllKeywords(): Keyword[] {
  return getFromStorage<Keyword[]>(STORAGE_KEYS.KEYWORDS, []);
}

export function getKeywordsByService(serviceId: string): Keyword[] {
  return getAllKeywords().filter(k => k.serviceId === serviceId);
}

export function saveKeyword(keyword: Keyword): void {
  const keywords = getAllKeywords();
  const index = keywords.findIndex(k => k.id === keyword.id);
  
  if (index >= 0) {
    keywords[index] = keyword;
  } else {
    keywords.push(keyword);
  }
  
  saveToStorage(STORAGE_KEYS.KEYWORDS, keywords);
}

// Mentions
export function getAllMentions(): Mention[] {
  return getFromStorage<Mention[]>(STORAGE_KEYS.MENTIONS, []);
}

export function getMentionsByService(serviceId: string): Mention[] {
  return getAllMentions().filter(m => m.serviceId === serviceId);
}

export function saveMention(mention: Mention): void {
  const mentions = getAllMentions();
  mentions.unshift(mention); // Add to beginning for latest first
  saveToStorage(STORAGE_KEYS.MENTIONS, mentions);
}

export function saveMentions(newMentions: Mention[]): void {
  const mentions = getAllMentions();
  mentions.unshift(...newMentions);
  saveToStorage(STORAGE_KEYS.MENTIONS, mentions);
}

export function updateMention(id: string, updates: Partial<Mention>): void {
  const mentions = getAllMentions();
  const index = mentions.findIndex(m => m.id === id);
  
  if (index >= 0) {
    mentions[index] = { ...mentions[index], ...updates };
    saveToStorage(STORAGE_KEYS.MENTIONS, mentions);
  }
}

// Alerts
export function getAllAlerts(): Alert[] {
  return getFromStorage<Alert[]>(STORAGE_KEYS.ALERTS, []);
}

export function getAlertsByUser(userId: string): Alert[] {
  return getAllAlerts().filter(a => a.userId === userId);
}

export function saveAlert(alert: Alert): void {
  const alerts = getAllAlerts();
  alerts.unshift(alert); // Add to beginning for latest first
  saveToStorage(STORAGE_KEYS.ALERTS, alerts);
}

export function markAlertAsRead(id: string): void {
  const alerts = getAllAlerts();
  const index = alerts.findIndex(a => a.id === id);
  
  if (index >= 0) {
    alerts[index].isRead = true;
    saveToStorage(STORAGE_KEYS.ALERTS, alerts);
  }
}

export function markAllAlertsAsRead(userId: string): void {
  const alerts = getAllAlerts();
  alerts.forEach(alert => {
    if (alert.userId === userId) {
      alert.isRead = true;
    }
  });
  saveToStorage(STORAGE_KEYS.ALERTS, alerts);
}

// Clear all data
export function clearAllData(): void {
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
}
