export type ExperimentRecord = {
  id: string;
  name: string;
  status: 'draft' | 'running' | 'completed';
};
