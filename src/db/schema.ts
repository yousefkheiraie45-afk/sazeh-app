export interface Project {
  id: number;
  name: string;
  address: string;
  clientName: string;
  startDate: string;
  endDate: string;
  budget: number;
  spent: number;
  progress: number;
  status: 'active' | 'paused' | 'completed';
  floors: number;
  area: number;
}

export interface Phase {
  id: number;
  projectId: number;
  name: string;
  order: number;
  progress: number;
  budget: number;
  spent: number;
  startDate: string;
  endDate: string;
}

export interface Task {
  id: number;
  phaseId: number;
  projectId: number;
  name: string;
  startDate: string;
  endDate: string;
  progress: number;
  assignedTo: string;
  status: 'pending' | 'in_progress' | 'completed' | 'delayed';
}

export interface Material {
  id: number;
  name: string;
  category: string;
  unit: string;
  price: number;
  stock: number;
  minStock: number;
  supplier: string;
}

export interface MaterialOrder {
  id: number;
  materialId: number;
  projectId: number;
  quantity: number;
  totalCost: number;
  orderDate: string;
  supplier: string;
  status: 'ordered' | 'received' | 'cancelled';
}

export interface TeamMember {
  id: number;
  name: string;
  role: string;
  phone: string;
  projectId: number;
  salary: number;
  status: 'active' | 'inactive';
}

export interface Inspection {
  id: number;
  projectId: number;
  type: string;
  inspectorName: string;
  date: string;
  result: string;
  status: 'passed' | 'failed' | 'pending';
  notes: string;
}

export interface Contract {
  id: number;
  projectId: number;
  title: string;
  contractorName: string;
  amount: number;
  startDate: string;
  endDate: string;
  status: 'active' | 'completed' | 'cancelled';
  description: string;
}

export interface BudgetItem {
  id: number;
  projectId: number;
  category: string;
  planned: number;
  actual: number;
  description: string;
}

export interface HseIncident {
  id: number;
  projectId: number;
  type: 'accident' | 'near_miss' | 'violation' | 'inspection';
  description: string;
  date: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  reportedBy: string;
  status: 'open' | 'closed';
}

export interface Permit {
  id: number;
  projectId: number;
  type: string;
  authority: string;
  permitNumber: string;
  issueDate: string;
  expiryDate: string;
  status: 'valid' | 'expired' | 'pending';
}

export interface DesignAsset {
  id: number;
  projectId: number;
  name: string;
  type: 'architectural' | 'structural' | 'electrical' | 'mechanical';
  version: string;
  uploadDate: string;
  fileUrl: string;
  status: 'approved' | 'pending' | 'rejected';
}

export interface AssistantMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface StructuralItem {
  id: number;
  projectId: number;
  title: string;
  materialType: string;
  progressPercent: number;
  status: 'completed' | 'in_progress' | 'delayed' | 'pending';
  createdAt: string;
}

export interface Report {
  id: number;
  projectId: number;
  title: string;
  reportType: 'weekly' | 'monthly' | 'financial' | 'technical';
  summary: string;
  createdAt: string;
}
