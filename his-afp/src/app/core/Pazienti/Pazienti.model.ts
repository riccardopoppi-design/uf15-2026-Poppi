export interface Paziente {
  id: string;
  nome: string;
  cognome: string;
  braccialetto: string;
  eta: number;
  codiceColore: string;
  note: string;
  patologia: string;
}

export interface PazienteDTO {
  id: number;
  braccialetto: string;
  dataOraIngresso: string;
  stato: string;
  noteTriage: string;
  patologiaCode: string;
  nome: string;
  cognome: string;
  dataNascita: string;
  sex: string;
  codiceFiscale: string;
  patologiaDescrizione: string;
  coloreCode: string;
  coloreHex: string;
  coloreNome: string;
  modalitaArrivoCode: string;
  modalitaArrivoDescrizione: string;
  indirizzoVia: string;
  indirizzoCivico: string;
  comune: string;
  provincia: string;
}

export interface PatientAdmission {
  anagrafica: {
    nome: string;
    cognome: string;
    dataNascita: string;
    codiceFiscale: string;
    sesso: string;
  };
  sanitaria: {
    patologia: string;
    codiceColore: string;
    modArrivo: string;
    noteTriage: string;
  };
  residenza: {
    via: string;
    civico: string;
    comune: string;
    provincia: string;
  };
}

export interface PatientAdmissionRes {
  id: number;
  braccialetto: string;
}

// ==========================================
// --- MODELLI PER TASK 1 e 2 (RICERCA E FLUSSO) ---
// ==========================================

export interface AnagraficaPaziente {
  nome: string;
  cognome: string;
  codiceFiscale: string;
  dataNascita: string;
  sesso: string;
}

export interface AccettazionePayload {
  anagrafica: AnagraficaPaziente;
  sanitaria: {
    patologia: string;
    codiceColore: string;
    modArrivo: string;
    noteTriage: string;
  };
  residenza: {
    via: string;
    civico: string;
    comune: string;
    provincia: string;
  };
}

export interface PatientSearchDTO {
  codiceFiscale?: string;
  nome?: string;
  cognome?: string;
  dataNascita?: string;
}

export interface BackendPatientRow {
  id: number;
  nome: string;
  cognome: string;
  codice_fiscale: string;
  data_nascita: string;
  sesso: string;
}

// ==========================================
// --- NUOVI MODELLI PER TASK 3 (DIMESSI 24H) ---
// ==========================================

export interface PazienteDimesso {
  braccialetto: string;
  nome: string;
  cognome: string;
  dataOraIngresso: string;
  dataOraDimissione: string;
}

export interface MonitorDimessiResponse {
  status: string;
  results: number;
  data: PazienteDimesso[];
}