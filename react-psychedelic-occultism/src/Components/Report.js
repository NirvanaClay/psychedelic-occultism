import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

import AddToWebButton from './AddToWebButton';
import Associations from './Associations';
import ContentEntities from './ContentEntities';
import Interpretations from './Interpretations';

import '../Styles/report.scss';

const Report = ({ user }) => {
  const { id: reportId } = useParams();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [associationVersion, setAssociationVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const fetchReport = async () => {
      setLoading(true);
      setError(null);
      setReport(null);

      try {
        const response = await fetch(
          `http://localhost:3001/api/reports/${reportId}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch report');
        }

        const data = await response.json();
        setReport(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error fetching report:', err);
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchReport();

    return () => controller.abort();
  }, [reportId]);

  if (loading) return <div>Loading report...</div>;
  if (error) return <div>{error}</div>;
  if (!report) return <div>Report not found.</div>;

  const isOwner =
    !!user &&
    String(user._id) === String(report.createdBy?._id || report.createdBy);

  return (
    <div id="report">
      <header className="report__header">
        <h1>{report.title}</h1>

        <p className="report__type">
          {report.type}
        </p>
      </header>

      <div className="report__content">
        <p>{report.content}</p>
      </div>

      <ContentEntities
        refModel="Report"
        refId={report._id}
        isOwner={isOwner}
        onAssociationChange={() => setAssociationVersion((version) => version + 1)}
      />

      <AddToWebButton
        refModel="Report"
        refId={report._id}
      />

      <Interpretations
        refModel="Report"
        refId={report._id}
        user={user}
      />

      <Associations
        refModel="Report"
        refId={report._id}
        name={report.title}
        isOwner={isOwner}
        refreshKey={associationVersion}
      />
    </div>
  );
};

export default Report;
