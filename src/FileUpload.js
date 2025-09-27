import React, { useState, useEffect } from "react";
import axios from "axios";

function FileUpload() {
  const [progress, setProgress] = useState({
    processed: 0,
    totalRows: 0,
    errorCount: 0,
  });
  const [errorFile, setErrorFile] = useState(null);

  const uploadFile = async (e) => {
    const file = e.target.files[0];
    const formData = new FormData();
    formData.append("file", file);

    await axios
      .post("http://localhost:5000/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      })
      .then((res) => setErrorFile(res.data.errorFile));
  };

  useEffect(() => {
    const eventSource = new EventSource("http://localhost:5000/progress");
    eventSource.onmessage = (e) => {
      const data = JSON.parse(e.data);
      setProgress(data);
      console.log(JSON.stringify(e.data));
    };

    eventSource.addEventListener("progress", function (event) {
      const data = JSON.parse(event.data);
      setProgress(data);
      console.log("Named event 'progress':", data);
    });
    return () => eventSource.close();
  }, []);

  return (
    <div>
      <input type="file" onChange={uploadFile} />
      <progress value={progress.processed} max={progress.totalRows}></progress>
      <p>
        {progress.processed}/{progress.totalRows} processed
      </p>
      <p>{progress.errorCount} errors</p>
      {errorFile && (
        <a href={`http://localhost:5000/${errorFile}`} download>
          Download Error File
        </a>
      )}
    </div>
  );
}

export default FileUpload;
