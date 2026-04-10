export interface PrescriptionItem {
  medicamento: string;
  dosis: string;
  frecuencia: string;
  duracion: string;
}

export interface CalendarEvent {
  summary: string;
  start_time: string; // ISO 8601 format
  end_time: string;   // ISO 8601 format
}