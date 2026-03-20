// Initialize demo data for the application

import { User, Agency, Client, MonitoringService } from './types';
import {
  saveUser,
  setCurrentUser,
  saveAgency,
  saveClient,
  saveService,
  getCurrentUser,
  getAllUsers
} from './storage';
import { monitoringEngine } from './monitoringEngine';

export function initializeDemoData() {
  // Check if already initialized
  const existingUsers = getAllUsers();
  if (existingUsers.length > 0) {
    console.log('Demo data already exists');
    return;
  }
  
  console.log('Initializing demo data...');
  
  // Create demo single user
  const singleUser: User = {
    id: 'user_single_1',
    email: 'john@example.com',
    name: 'John Smith',
    userType: 'single',
    createdAt: new Date()
  };
  saveUser(singleUser);
  
  // Create demo agency
  const agency: Agency = {
    id: 'agency_1',
    name: 'Digital PR Agency',
    createdAt: new Date(),
    ownerId: 'user_agency_1'
  };
  saveAgency(agency);
  
  // Create demo agency user
  const agencyUser: User = {
    id: 'user_agency_1',
    email: 'michael@digitalpr.com',
    name: 'Michael Chen',
    userType: 'agency',
    agencyId: agency.id,
    createdAt: new Date()
  };
  saveUser(agencyUser);
  
  // Create demo clients for agency
  const clients: Client[] = [
    {
      id: 'client_1',
      agencyId: agency.id,
      name: 'TechCorp Inc.',
      email: 'contact@techcorp.com',
      industry: 'Technology',
      status: 'active',
      createdAt: new Date(),
      totalServices: 0,
      totalSpent: 0
    },
    {
      id: 'client_2',
      agencyId: agency.id,
      name: 'BrandFlow',
      email: 'hello@brandflow.com',
      industry: 'Marketing',
      status: 'active',
      createdAt: new Date(),
      totalServices: 0,
      totalSpent: 0
    },
    {
      id: 'client_3',
      agencyId: agency.id,
      name: 'EcoLife Products',
      email: 'support@ecolife.com',
      industry: 'Retail',
      status: 'active',
      createdAt: new Date(),
      totalServices: 0,
      totalSpent: 0
    }
  ];
  
  clients.forEach(client => saveClient(client));
  
  // Create demo services for single user
  const singleUserService: MonitoringService = {
    id: 'service_single_1',
    userId: singleUser.id,
    name: 'Brand Monitoring',
    description: 'Track mentions of our brand across social media',
    keywords: ['MyBrand', 'MyProduct', '@mybrand'],
    status: 'active',
    budgetType: 'daily',
    budgetAmount: 50,
    spent: 0,
    duration: 30,
    startDate: new Date(),
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    createdAt: new Date(),
    mentions: 0,
    sentiment: {
      positive: 0,
      neutral: 0,
      negative: 0
    }
  };
  
  saveService(singleUserService);
  monitoringEngine.initializeService(singleUserService);
  
  // Create demo services for agency clients
  const clientServices: MonitoringService[] = [
    {
      id: 'service_client_1',
      userId: agencyUser.id,
      clientId: clients[0].id,
      agencyId: agency.id,
      name: 'Product Launch Campaign',
      description: 'Monitor social media buzz around new product launch',
      keywords: ['TechCorp', 'NewProduct2024', 'Innovation'],
      status: 'active',
      budgetType: 'total',
      budgetAmount: 500,
      spent: 0,
      duration: 60,
      startDate: new Date(),
      endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      mentions: 0,
      sentiment: {
        positive: 0,
        neutral: 0,
        negative: 0
      }
    },
    {
      id: 'service_client_2',
      userId: agencyUser.id,
      clientId: clients[1].id,
      agencyId: agency.id,
      name: 'Competitor Analysis',
      description: 'Track competitor mentions and market sentiment',
      keywords: ['CompetitorA', 'CompetitorB', 'MarketLeader'],
      status: 'active',
      budgetType: 'daily',
      budgetAmount: 75,
      spent: 0,
      duration: 90,
      startDate: new Date(),
      endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      mentions: 0,
      sentiment: {
        positive: 0,
        neutral: 0,
        negative: 0
      }
    },
    {
      id: 'service_client_3',
      userId: agencyUser.id,
      clientId: clients[2].id,
      agencyId: agency.id,
      name: 'Sustainability Campaign',
      description: 'Monitor eco-friendly product sentiment',
      keywords: ['EcoLife', 'Sustainable', 'GreenProducts'],
      status: 'active',
      budgetType: 'total',
      budgetAmount: 300,
      spent: 0,
      duration: 45,
      startDate: new Date(),
      endDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      createdAt: new Date(),
      mentions: 0,
      sentiment: {
        positive: 0,
        neutral: 0,
        negative: 0
      }
    }
  ];
  
  clientServices.forEach(service => {
    saveService(service);
    monitoringEngine.initializeService(service);
  });
  
  // Update client stats
  clients[0].totalServices = 1;
  clients[1].totalServices = 1;
  clients[2].totalServices = 1;
  
  clients.forEach(client => saveClient(client));
  
  console.log('✅ Demo data initialized successfully');
  console.log(`   - Created ${getAllUsers().length} users`);
  console.log(`   - Created ${clients.length} clients`);
  console.log(`   - Created ${1 + clientServices.length} services`);
}

export function loginAsSingleUser() {
  const user: User = {
    id: 'user_single_demo',
    email: 'demo@example.com',
    name: 'Demo User',
    userType: 'single',
    createdAt: new Date()
  };
  saveUser(user);
  setCurrentUser(user);
  return user;
}

export function loginAsAgencyUser() {
  const agency: Agency = {
    id: 'agency_demo',
    name: 'Demo Agency',
    createdAt: new Date(),
    ownerId: 'user_agency_demo'
  };
  saveAgency(agency);
  
  const user: User = {
    id: 'user_agency_demo',
    email: 'agency@example.com',
    name: 'Agency Demo',
    userType: 'agency',
    agencyId: agency.id,
    createdAt: new Date()
  };
  saveUser(user);
  setCurrentUser(user);
  return user;
}
