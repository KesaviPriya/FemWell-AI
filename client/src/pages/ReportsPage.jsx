import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api.js';
import GlassCard from '../components/common/GlassCard.jsx';
import GradientButton from '../components/common/GradientButton.jsx';
import SectionHeader from '../components/common/SectionHeader.jsx';
import Loader from '../components/common/Loader.jsx';
import { FileDown, FileText, ArrowLeft, ShieldAlert } from 'lucide-react';
import { 
  Document, Page, Text, View, StyleSheet, PDFDownloadLink, PDFViewer 
} from '@react-pdf/renderer';

// Define styles for PDF PDF compilation
const pdfStyles = StyleSheet.create({
  page: {
    padding: 40,
    fontFamily: 'Helvetica',
    fontSize: 10,
    lineHeight: 1.5,
    color: '#333333'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#FF6B9A',
    paddingBottom: 15,
    marginBottom: 20
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FF6B9A'
  },
  subtitle: {
    fontSize: 8,
    color: '#9B87F5',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 2
  },
  meta: {
    textAlign: 'right'
  },
  section: {
    marginBottom: 15
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#0F0712',
    backgroundColor: '#FFF8FB',
    padding: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#9B87F5',
    marginBottom: 10
  },
  patientGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 15
  },
  patientItem: {
    width: '50%',
    paddingVertical: 3
  },
  label: {
    color: '#777777',
    fontWeight: 'bold'
  },
  value: {
    color: '#333333'
  },
  riskRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 5,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5E5'
  },
  riskName: {
    fontWeight: 'bold'
  },
  riskScore: {
    color: '#FF6B9A',
    fontWeight: 'bold'
  },
  tipsBox: {
    backgroundColor: '#F3F4F6',
    padding: 10,
    borderRadius: 8,
    marginTop: 5
  },
  tipText: {
    fontSize: 8.5,
    color: '#555555',
    marginBottom: 4
  },
  disclaimer: {
    marginTop: 30,
    paddingTop: 10,
    borderTopWidth: 0.5,
    borderTopColor: '#E5E5E5',
    fontSize: 7,
    color: '#999999',
    textAlign: 'justify'
  }
});

// React PDF Document Component
const HealthReportDocument = ({ data }) => {
  const user = data?.user || {};
  const score = data?.score || {};
  const assessments = data?.assessments || [];
  const reports = data?.reports || [];

  return (
    <Document>
      <Page size="A4" style={pdfStyles.page}>
        
        {/* Header */}
        <View style={pdfStyles.header}>
          <View>
            <Text style={pdfStyles.title}>FemWell AI Report</Text>
            <Text style={pdfStyles.subtitle}>Preventive Hormone Screening Dossier</Text>
          </View>
          <View style={pdfStyles.meta}>
            <Text style={{ fontWeight: 'bold' }}>Report ID: FW-{user._id?.slice(-8).toUpperCase()}</Text>
            <Text style={{ fontSize: 8, color: '#777777' }}>Compiled: {new Date().toLocaleDateString()}</Text>
          </View>
        </View>

        {/* Patient Info */}
        <View style={pdfStyles.section}>
          <Text style={pdfStyles.sectionTitle}>Patient Particulars</Text>
          <View style={pdfStyles.patientGrid}>
            <View style={pdfStyles.patientItem}>
              <Text><Text style={pdfStyles.label}>Full Name: </Text><Text style={pdfStyles.value}>{user.name}</Text></Text>
            </View>
            <View style={pdfStyles.patientItem}>
              <Text><Text style={pdfStyles.label}>Email Address: </Text><Text style={pdfStyles.value}>{user.email}</Text></Text>
            </View>
            <View style={pdfStyles.patientItem}>
              <Text><Text style={pdfStyles.label}>Date of Birth: </Text><Text style={pdfStyles.value}>{user.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString() : 'N/A'}</Text></Text>
            </View>
            <View style={pdfStyles.patientItem}>
              <Text><Text style={pdfStyles.label}>Weight Profile: </Text><Text style={pdfStyles.value}>{user.weight ? `${user.weight} kg` : 'N/A'}</Text></Text>
            </View>
          </View>
        </View>

        {/* Executive Summary */}
        <View style={pdfStyles.section}>
          <Text style={pdfStyles.sectionTitle}>Executive Assessment Summary</Text>
          <Text style={{ fontSize: 9, color: '#555555', marginBottom: 5 }}>
            This preventive health report aggregates symptoms, cycle regularity, and clinical weights. Your calculated overall health index score is {score.overallScore || 90}/100. Below is a catalog of screened endocrine risks.
          </Text>
        </View>

        {/* Screenings Risk Table */}
        <View style={pdfStyles.section}>
          <Text style={pdfStyles.sectionTitle}>Calculated Screening Risk Logs</Text>
          {assessments.length > 0 ? (
            assessments.map((ass) => (
              <View key={ass._id} style={pdfStyles.riskRow}>
                <Text style={pdfStyles.riskName}>{ass.conditionType} Risk Index</Text>
                <Text style={{ color: ass.riskLevel === 'HIGH' || ass.riskLevel === 'CRITICAL' ? '#FF6B9A' : '#7ED6A7', fontWeight: 'bold' }}>
                  {ass.riskLevel} ({ass.riskScore}/100)
                </Text>
              </View>
            ))
          ) : (
            <Text style={{ fontStyle: 'italic', color: '#777777' }}>No diagnostic screenings logged yet.</Text>
          )}
        </View>

        {/* Lifestyle & Diet Recommendations */}
        <View style={pdfStyles.section}>
          <Text style={pdfStyles.sectionTitle}>Target Wellness Recommendations</Text>
          <View style={pdfStyles.tipsBox}>
            <Text style={pdfStyles.tipText}>• Prioritize a low-glycemic meal schedule rich in complex fiber to maintain insulin stability.</Text>
            <Text style={pdfStyles.tipText}>• Log 150 minutes of moderate strength or yoga movements to optimize peripheral endocrine functions.</Text>
            <Text style={pdfStyles.tipText}>• Track hydration targets (+2000ml) daily to flush cellular waste and support lymph channels.</Text>
          </View>
        </View>

        {/* Legal Disclaimer */}
        <View style={pdfStyles.disclaimer}>
          <Text>
            FemWell AI is a preventive health screening and educational platform. It does not compile clinical diagnoses, write prescriptions, or replace certified clinical consultations. Always consult a licensed healthcare provider for medical advice, diagnosis, or treatment.
          </Text>
        </View>

      </Page>
    </Document>
  );
};

export const ReportsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPassport = async () => {
      try {
        const res = await api.get('/user/health-passport');
        setData(res.data.data);
      } catch (err) {
        console.error('[ReportsPage] Error loading data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPassport();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
        <Loader size="lg" />
        <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">Compiling PDF Documents...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-100 dark:border-surface-darkTertiary pb-4 mb-2">
        <SectionHeader 
          eyebrow="PDF Compilation Center"
          title="Printable Medical Reports"
          subtitle="Generate, preview, and export A4 clinical reports compiled from local wellness parameters."
        />
        <Link to="/passport">
          <GradientButton variant="ghost" icon={<ArrowLeft className="w-3.5 h-3.5" />}>
            Back to Passport
          </GradientButton>
        </Link>
      </div>

      {/* PDF Generation split panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Card: Summary Export */}
        <GlassCard className="p-6 flex flex-col justify-between h-fit lg:col-span-1">
          <div>
            <div className="p-3 bg-primary-100/40 dark:bg-primary-950/20 text-primary-500 rounded-2xl w-fit mb-4">
              <FileText className="w-6 h-6" />
            </div>
            
            <h3 className="text-sm font-bold text-gray-800 dark:text-white uppercase tracking-wider">
              A4 Health Passport PDF
            </h3>
            
            <p className="text-[11px] text-gray-400 leading-relaxed mt-2.5">
              Includes patient particulars, calculated screening indexes for PCOS, thyroid, and fibroids, lifestyle tips, and clinician notifications.
            </p>
          </div>

          <div className="mt-8">
            {data && (
              <PDFDownloadLink 
                document={<HealthReportDocument data={data} />} 
                fileName={`FemWell_Health_Report_${data.user?._id?.slice(-6) || 'patient'}.pdf`}
                className="w-full inline-block"
              >
                {({ blob, url, loading: pdfLoading, error }) => (
                  <GradientButton 
                    variant="primary" 
                    fullWidth 
                    loading={pdfLoading}
                    disabled={pdfLoading}
                    icon={<FileDown className="w-4 h-4" />}
                  >
                    {pdfLoading ? 'Compiling PDF...' : 'Download PDF Report'}
                  </GradientButton>
                )}
              </PDFDownloadLink>
            )}
          </div>
        </GlassCard>

        {/* Right Columns: Interactive PDF Viewer / Mock Preview */}
        <div className="lg:col-span-2">
          <GlassCard className="p-0 overflow-hidden border border-gray-150 dark:border-surface-darkTertiary h-[500px]">
            {data ? (
              <PDFViewer width="100%" height="100%" showToolbar={true} className="border-0">
                <HealthReportDocument data={data} />
              </PDFViewer>
            ) : (
              <div className="flex items-center justify-center h-full text-xs text-gray-400 font-bold uppercase tracking-widest">
                No report data loaded
              </div>
            )}
          </GlassCard>
        </div>

      </div>

    </div>
  );
};

export default ReportsPage;
