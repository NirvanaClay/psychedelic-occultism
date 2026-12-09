import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import EntityLayout from './EntityLayout';
import EntityAssociationActions from './EntityAssociationActions';
import AddToWebButton from './AddToWebButton';
import Associations from './Associations';

import {
  EntityAssociationsProvider,
} from '../Context/EntityAssociationsContext';

import '../Styles/report.scss';

const REPORT_TYPES = [
  'Dream',
  'Psychedelic',
  'Meditation',
  'Mystical',
  'Synchronicity',
  'Other',
];

const Report = ({ user }) => {
  const { id: reportId } = useParams();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Editing state
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editType, setEditType] = useState('');
  const [editError, setEditError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const fetchReport = async () => {
      setLoading(true);
      setError('');
      setReport(null);
      setIsEditing(false);
      setEditError('');

      try {
        const token = localStorage.getItem('token');

        const response = await fetch(
          `http://localhost:3001/api/reports/${encodeURIComponent(reportId)}`,
          {
            signal: controller.signal,
            headers: token
              ? { Authorization: `Bearer ${token}` }
              : {},
          }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch report');
        }

        const data = await response.json();

        if (!controller.signal.aborted) {
          setReport(data);
        }
      } catch (err) {
        if (
          err.name !== 'AbortError' &&
          !controller.signal.aborted
        ) {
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
  }, [reportId, user?._id]);

  const creatorId =
    report?.createdBy?._id || report?.createdBy;

  const currentUserId = user?._id;

  const isOwner =
    Boolean(currentUserId && creatorId) &&
    String(currentUserId) === String(creatorId);

  const startEditing = () => {
    setEditTitle(report.title || '');
    setEditContent(report.content || '');
    setEditType(report.type || 'Other');
    setEditError('');
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setEditError('');
  };

  const saveReport = async (e) => {
    e.preventDefault();

    if (!isOwner || saving) return;

    if (!editTitle.trim()) {
      setEditError('Report title is required.');
      return;
    }

    if (!editContent.trim()) {
      setEditError('Report content cannot be empty.');
      return;
    }

    if (!REPORT_TYPES.includes(editType)) {
      setEditError('Please select a valid report type.');
      return;
    }

    setSaving(true);
    setEditError('');

    try {
      const token = localStorage.getItem('token');

      if (!token) {
        throw new Error(
          'You must be logged in to edit a report.'
        );
      }

      const response = await fetch(
        `http://localhost:3001/api/reports/${encodeURIComponent(report._id)}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: editTitle.trim(),
            content: editContent.trim(),
            type: editType,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
          data.message ||
          'Failed to update report.'
        );
      }

      setReport(previousReport => ({
        ...previousReport,
        title: data.title ?? editTitle.trim(),
        content: data.content ?? editContent.trim(),
        type: data.type ?? editType,
        updatedAt: data.updatedAt ?? previousReport.updatedAt,
      }));

      setIsEditing(false);
    } catch (err) {
      console.error('Error updating report:', err);
      setEditError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div id="report">Loading report...</div>;
  }

  if (error) {
    return (
      <div id="report" className="error">
        {error}
      </div>
    );
  }

  if (!report) {
    return <div id="report">Report not found.</div>;
  }

  const reportName =
    report.title?.trim() ||
    report.content?.trim().slice(0, 80) ||
    'Untitled Report';

  return (
    <article id="report">
      <EntityAssociationsProvider
        refModel="Report"
        refId={report._id}
      >
        <div className="report-layout">

          <EntityLayout
            refModel="Report"
            isOwner={isOwner}
          >
            <Link to="/reports" className="back-link">
              ← All Reports
            </Link>

            <section className="report-section report-section--content">

              {isEditing && isOwner ? (
                <form
                  className="report-edit-form"
                  onSubmit={saveReport}
                >
                  <div className="report-edit-field">
                    <label htmlFor="report-edit-title">
                      Title
                    </label>

                    <input
                      id="report-edit-title"
                      type="text"
                      value={editTitle}
                      onChange={(e) =>
                        setEditTitle(e.target.value)
                      }
                      disabled={saving}
                      required
                    />
                  </div>

                  <div className="report-edit-field">
                    <label htmlFor="report-edit-type">
                      Report Type
                    </label>

                    <select
                      id="report-edit-type"
                      value={editType}
                      onChange={(e) =>
                        setEditType(e.target.value)
                      }
                      disabled={saving}
                    >
                      {REPORT_TYPES.map(type => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="report-edit-field">
                    <label htmlFor="report-edit-content">
                      Content
                    </label>

                    <textarea
                      id="report-edit-content"
                      value={editContent}
                      onChange={(e) =>
                        setEditContent(e.target.value)
                      }
                      rows={16}
                      disabled={saving}
                      required
                    />
                  </div>

                  {editError && (
                    <p
                      className="report-edit-error"
                      role="alert"
                    >
                      {editError}
                    </p>
                  )}

                  <div className="report-edit-actions">
                    <button
                      type="button"
                      onClick={cancelEditing}
                      disabled={saving}
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={saving}
                    >
                      {saving ? 'Saving...' : 'Save'}
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <header className="report-header">

                    <span className="report-type">
                      {report.type} Report
                    </span>

                    {report.title && (
                      <h1>{report.title}</h1>
                    )}

                    <div className="report-meta">
                      <span>
                        By {
                          report.anonymous
                            ? 'Anonymous'
                            : report.createdBy?.username ||
                              'Unknown author'
                        }
                      </span>

                      {report.createdAt && (
                        <span>
                          {new Date(
                            report.createdAt
                          ).toLocaleDateString()}
                        </span>
                      )}
                    </div>

                  </header>

                  <div className="report-content">
                    {report.content
                      .split(/\r?\n/)
                      .filter(paragraph => paragraph.trim())
                      .map((paragraph, index) => (
                        <p key={index}>{paragraph}</p>
                      ))}
                  </div>

                  <footer className="report-footer">

                    <div className="report-actions">

                      <AddToWebButton
                        refModel="Report"
                        refId={report._id}
                      />

                      {isOwner && (
                        <button
                          type="button"
                          className="report-edit-button"
                          onClick={startEditing}
                          title="Edit Report"
                        >
                          <i
                            className="fas fa-pencil-alt"
                            aria-hidden="true"
                          ></i>
                          Edit
                        </button>
                      )}

                    </div>

                    <EntityAssociationActions
                      refModel="Report"
                      refId={report._id}
                      name={reportName}
                      isOwner={isOwner}
                    />

                  </footer>
                </>
              )}

            </section>

          </EntityLayout>

          <section className="report-section report-section--associations">
            <Associations
              refModel="Report"
              refId={report._id}
              name={reportName}
              isOwner={isOwner}
            />
          </section>

        </div>
      </EntityAssociationsProvider>
    </article>
  );
};

export default Report;