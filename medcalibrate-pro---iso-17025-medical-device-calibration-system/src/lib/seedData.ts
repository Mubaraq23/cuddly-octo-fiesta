import { collection, addDoc, getDocs, query, limit } from 'firebase/firestore';
import { db } from './firebase';

export const seedDatabase = async () => {
  const collectionsToCheck = ['customers', 'devices', 'standards', 'templates'];
  
  // Quick check to avoid double-seeding
  const customerSnap = await getDocs(query(collection(db, 'customers'), limit(1)));
  if (!customerSnap.empty) {
    console.log('Database already has data. Skipping seed.');
    return;
  }

  // 1. Seed Customers (Hospitals/Clinics)
  const customers = [
    { name: 'RSUD Jakarta Pusat', address: 'Jl. Kesehatan No. 1', contactPerson: 'Dr. Andi', email: 'info@rsudjp.go.id', phone: '021-123456' },
    { name: 'Lab Klinik BioMedika', address: 'Jl. Sudirman No. 45', contactPerson: 'Ibu Sarah', email: 'lab@biomedika.com', phone: '021-987654' },
    { name: 'Puskesmas Menteng', address: 'Jl. Menteng Raya', contactPerson: 'Bpk. Budi', email: 'pkms.menteng@jakarta.go.id', phone: '021-555666' }
  ];

  const customerRefs = [];
  for (const c of customers) {
    const docRef = await addDoc(collection(db, 'customers'), c);
    customerRefs.push(docRef.id);
  }

  // 2. Seed Reference Standards
  const standards = [
    { name: 'Digital Multimeter', manufacturer: 'Fluke', model: '8845A', serialNumber: 'SN-DM-001', certNumber: 'CERT-STD-001', nextCalibration: '2027-01-15' },
    { name: 'Electrical Safety Analyzer', manufacturer: 'Fluke Biomedical', model: 'ESA615', serialNumber: 'SN-ESA-042', certNumber: 'CERT-STD-002', nextCalibration: '2026-11-20' },
    { name: 'Infusion Pump Analyzer', manufacturer: 'Rigel Medical', model: 'Multi-Flo', serialNumber: 'SN-IPA-099', certNumber: 'CERT-STD-003', nextCalibration: '2027-03-10' }
  ];

  for (const s of standards) {
    await addDoc(collection(db, 'standards'), s);
  }

  // 3. Seed Calibration Templates (Master Lembar Kerja)
  const templates = [
    {
      name: 'Worksheet Infusion Pump',
      deviceType: 'LIFE_SUPPORT',
      units: 'mL/h',
      points: [10, 50, 100, 200],
      mpe: 5,
      description: 'Metode Volumetrik - ISO 8655'
    },
    {
      name: 'Worksheet EKG / ECG Monitor',
      deviceType: 'DIAGNOSTIC',
      units: 'BPM',
      points: [30, 60, 120, 240],
      mpe: 1,
      description: 'Akurasi Laju Jantung'
    },
    {
      name: 'Worksheet Sphygmomanometer',
      deviceType: 'DIAGNOSTIC',
      units: 'mmHg',
      points: [0, 50, 100, 150, 200, 250],
      mpe: 3,
      description: 'Uji Tekanan Statis'
    },
    {
      name: 'Worksheet Suction Pump',
      deviceType: 'THERAPEUTIC',
      units: 'kPa',
      points: [-20, -40, -60, -80],
      mpe: 10,
      description: 'Uji Tekanan Vakum Maksimun'
    }
  ];

  for (const t of templates) {
    await addDoc(collection(db, 'templates'), t);
  }

  // 4. Seed Devices
  const devices = [
    { name: 'Infusion Pump', manufacturer: 'Terumo', model: 'TE-331', serialNumber: 'T-990821', customerId: customerRefs[0], deviceType: 'LIFE_SUPPORT' },
    { name: 'Patient Monitor', manufacturer: 'Mindray', model: 'uMEC 12', serialNumber: 'M-112233', customerId: customerRefs[0], deviceType: 'DIAGNOSTIC' },
    { name: 'Defibrillator', manufacturer: 'Zoll', model: 'R Series', serialNumber: 'Z-556677', customerId: customerRefs[1], deviceType: 'EMERGENCY' },
    { name: 'Syringe Pump', manufacturer: 'B.Braun', model: 'Perfusor Space', serialNumber: 'B-883311', customerId: customerRefs[2], deviceType: 'LIFE_SUPPORT' },
    { name: 'ECG 12-Channel', manufacturer: 'GE Healthcare', model: 'MAC 2000', serialNumber: 'GE-ECG-772', customerId: customerRefs[0], deviceType: 'DIAGNOSTIC' },
    { name: 'Suction Pump', manufacturer: 'Medela', model: 'Dominant Flex', serialNumber: 'MED-SP-101', customerId: customerRefs[1], deviceType: 'THERAPEUTIC' },
    { name: 'Centrifuge', manufacturer: 'Eppendorf', model: '5424 R', serialNumber: 'EPP-C-990', customerId: customerRefs[1], deviceType: 'LABORATORY' }
  ];

  for (const d of devices) {
    await addDoc(collection(db, 'devices'), d);
  }

  // 4. Seed some mock Certificates
  const certificates = [
    { number: 'CERT/2026/04/001', device: 'Infusion Pump Terumo', customer: 'RSUD Jakarta Pusat', date: '2026-04-15', id: 'f72k9' },
    { number: 'CERT/2026/05/002', device: 'Patient Monitor Mindray', customer: 'RSUD Jakarta Pusat', date: '2026-05-01', id: 'a92l1' },
    { number: 'CERT/2026/05/003', device: 'ECG 12-Channel GE', customer: 'RSUD Jakarta Pusat', date: '2026-05-05', id: 's01m5' }
  ];

  for (const c of certificates) {
    await addDoc(collection(db, 'certificates'), c);
  }

  // 5. Seed Users
  const users = [
    { displayName: 'Anwar Sadat', email: 'anwar@medcalib.id', role: 'TECHNICIAN' },
    { displayName: 'Siska Lestari', email: 'siska@medcalib.id', role: 'TECHNICIAN' },
    { displayName: 'Dr. Hendra', email: 'hendra@medcalib.id', role: 'QUALITY_MANAGER' },
    { displayName: 'Admin Main', email: 'admin@medcalib.id', role: 'ADMIN' }
  ];

  for (const u of users) {
    await addDoc(collection(db, 'users'), u);
  }

  console.log('Seeding completed successfully!');
};
