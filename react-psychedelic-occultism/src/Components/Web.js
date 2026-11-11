
import { useEffect, useState } from "react";
import { fetchWebById } from "../api/webs.js";
import { Link, useParams } from 'react-router-dom';

import '../Styles/web.scss';

const nodePaths = {
  Person: (item) => `/people/${item.slug}`,
  Source: (item) => `/sources/${item._id}`,
  Quote: (item) => `/quotes/${item._id}`,
  Spirituality: (item) => `/spirituality/${item._id}`,
  Concept: (item) => `/concepts/${item.slug}`,
  Experience: (item) => `/experiences/${item._id}`,
  Writing: (item) => `/writings/${item._id}`,
  Report: (item) => `/reports/${item._id}`,
};

const Web = () => {
  const { id } = useParams();

  const [web, setWeb] = useState(null);

  useEffect(() => {
    const loadWeb = async () => {
      const data = await fetchWebById(id);
      console.log('Fetched web:', data);
      setWeb(data);
    };

    loadWeb();
  }, [id]);

  if (!web) {
    return <p>Loading web...</p>;
  }

  return (
    <div id="web">
      <h1>{web.title}</h1>
      <p>{web.description}</p>

      <div className="web-nodes">
        {web.nodes.map((node) => {
          const item = node.refId;
          if (!item) return null;

          const getPath = nodePaths[node.refModel];
          const path = getPath ? getPath(item) : null;

          let content;

          switch (node.refModel) {
            case 'Person':
              content = (
                <>
                  <h3>{item.name}</h3>
                  {item.image && (
                    <img src={item.image} alt={item.name} />
                  )}
                  <p>{item.bio}</p>
                </>
              );
              break;

            case 'Source':
              content = (
                <>
                  <h3>{item.title}</h3>
                  {item.image && (
                    <img src={item.image} alt={item.title} />
                  )}
                  <p>{item.description}</p>
                </>
              );
              break;

            case 'Quote':
              content = (
                <>
                  <blockquote>{item.text}</blockquote>
                  {item.person?.name && <p>{item.person.name}</p>}
                  {item.source?.title && <p>{item.source.title}</p>}
                  {item.reference && <p>{item.reference}</p>}
                </>
              );
              break;

            case 'Spirituality':
              content = (
                <>
                  <h3>{item.name}</h3>
                  <p>{item.defaultDescription}</p>
                </>
              );
              break;

            case 'Concept':
              content = (
                <>
                  <h3>{item.name}</h3>
                  {item.summary && <p>{item.summary}</p>}
                </>
              );
              break;

            case 'Experience':
              content = (
                <>
                  <h3>{item.name || item.title}</h3>
                  {item.summary && <p>{item.summary}</p>}
                  {item.description && <p>{item.description}</p>}
                </>
              );
              break;

            case 'Writing':
              content = (
                <>
                  <h3>{item.title}</h3>
                  {item.content && <p>{item.content}</p>}
                </>
              );
              break;

            case 'Report':
              content = (
                <>
                  <h3>{item.title || item.name}</h3>
                  {item.summary && <p>{item.summary}</p>}
                  {item.description && <p>{item.description}</p>}
                </>
              );
              break;

            default:
              return null;
          }

          return (
            <div
              key={`${node.refModel}-${item._id}`}
              className={`web-node web-node--${node.refModel.toLowerCase()}`}
            >
              {path ? (
                <Link to={path} className="web-node-link">
                  {content}
                </Link>
              ) : (
                content
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Web;
