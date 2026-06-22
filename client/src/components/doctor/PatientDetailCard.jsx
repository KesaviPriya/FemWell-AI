import React from 'react';
import Card from '../common/Card.jsx';
import Avatar from '../common/Avatar.jsx';
import Button from '../common/Button.jsx';
import { Mail, Calendar, Clipboard, FileText, PlusCircle } from 'lucide-react';

export const PatientDetailCard = ({ patient = {}, onActionClick, activeTab = '' }) => {
  const dob = patient.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString() : 'N/A';

  return (
    <Card className="p-6">
      <div className="flex flex-col sm:flex-row gap-4 items-center sm:items-start justify-between">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
          <Avatar src={patient.avatar} name={patient.name} size="lg" />
          <div className="flex flex-col gap-1">
            <h3 className="text-base font-extrabold text-gray-800 dark:text-white">
              {patient.name}
            </h3>
            <div className="flex flex-col gap-1 text-xs text-gray-500 dark:text-gray-400 mt-1">
              <span className="flex items-center gap-1.5 justify-center sm:justify-start">
                <Mail className="w-3.5 h-3.5 text-primary-500" />
                {patient.email}
              </span>
              <span className="flex items-center gap-1.5 justify-center sm:justify-start">
                <Calendar className="w-3.5 h-3.5 text-secondary-500" />
                DOB: {dob}
              </span>
            </div>
          </div>
        </div>

        {/* Action triggers */}
        <div className="flex gap-2 flex-wrap justify-center mt-2 sm:mt-0">
          <Button
            variant={activeTab === 'assessments' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => onActionClick('assessments')}
            className="flex items-center gap-1.5"
          >
            <Clipboard className="w-3.5 h-3.5" />
            Assessments
          </Button>
          <Button
            variant={activeTab === 'reports' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => onActionClick('reports')}
            className="flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5" />
            Reports
          </Button>
          <Button
            variant={activeTab === 'add-note' ? 'primary' : 'outline'}
            size="sm"
            onClick={() => onActionClick('add-note')}
            className="flex items-center gap-1.5"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            Consultation Note
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default PatientDetailCard;
