import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

import { useAuth } from '../Hooks/useAuth';

import '../Styles/reports.scss';

const Reports = () => {
  const { user, isLoggedIn } = useAuth();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    const fetchReports = async () => {
      setLoading(true);
      setError('');

      try {
        const token = localStorage.getItem('token');

        const response = await fetch(
          'http://localhost:3001/api/reports/all',
          {
            signal: controller.signal,
            headers: token
              ? { Authorization: `Bearer ${token}` }
              : {},
          }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch reports');
        }

        const data = await response.json();

        if (!controller.signal.aborted) {
          setReports(data);
        }
      } catch (err) {
        if (
          err.name !== 'AbortError' &&
          !controller.signal.aborted
        ) {
          console.error('Error fetching reports:', err);
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchReports();

    return () => controller.abort();
  }, [user?._id]);

  return (
    <div id="reports">

      <header className="reports-header">
        <div>
          <h1>Reports</h1>

          <p className="reports-description">
            Personal accounts of dreams, psychedelic
            experiences, meditation, and other
            experiential phenomena.
          </p>
        </div>

        {isLoggedIn && (
          <Link
            to="/reports/create"
            className="share-report-link"
          >
            Share Experience
          </Link>
        )}
      </header>

      {loading && <p>Loading reports...</p>}

      {error && (
        <p className="reports-error">{error}</p>
      )}

      {!loading && !error && reports.length === 0 && (
        <p className="reports-empty">
          No reports have been shared yet.
        </p>
      )}

      {!loading && !error && (
        <ul className="reports-list">

          {reports.map((report) => (
            <li
              key={report._id}
              className="report-card"
            >

              <span className="report-type">
                {report.type}
              </span>

              <h2>
                <Link to={`/reports/${report._id}`}>
                  {report.title}
                </Link>
              </h2>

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

              <p className="report-preview">
                {report.content}
              </p>

              <Link
                to={`/reports/${report._id}`}
                className="read-report-link"
              >
                Read Report →
              </Link>

            </li>
          ))}

        </ul>
      )}

    </div>
  );
};

export default Reports;