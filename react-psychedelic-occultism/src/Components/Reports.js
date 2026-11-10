import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

import '../Styles/reports.scss';

const Reports = () => {
  const [reports, setReports] = useState([]);

  useEffect(() => {
    fetch('http://localhost:3001/api/reports/all')
      .then((res) => {
        if (!res.ok) {
          throw new Error('Failed to fetch reports');
        }

        return res.json();
      })
      .then((data) => setReports(data))
      .catch((error) => {
        console.error('Error fetching reports:', error);
      });
  }, []);

  return (
    <div id="reports">
      <h1>Reports</h1>

      <ul>
        {reports.map((report) => (
          <li key={report._id}>
            <h2>
              <Link to={`/reports/${report._id}`}>
                {report.title}
              </Link>
            </h2>

            <p>{report.content}</p>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Reports;
