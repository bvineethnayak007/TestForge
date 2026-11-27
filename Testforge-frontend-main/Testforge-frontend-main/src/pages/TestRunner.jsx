import { useState } from 'react'

function TestRunner() {
  const [testName, setTestName] = useState('')
  const [testType, setTestType] = useState('Functional Testing')
  const [description, setDescription] = useState('')

  const [url, setUrl] = useState('')
  const [method, setMethod] = useState('GET')

  const [queryParams, setQueryParams] = useState('')
  const [requestBody, setRequestBody] = useState('')
  const [timeout, setTimeoutValue] = useState(5000)

  const [result, setResult] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)

  // Permanent, unchangeable default header
  const fixedHeaders = { 'Content-Type': 'application/json' }

  function validateForm() {
    const newErrors = {}

    if (!testName.trim()) {
      newErrors.testName = 'Test name is required.'
    } else if (testName.trim().length > 100) {
      newErrors.testName = 'Test name cannot exceed 100 characters.'
    }

    if (!url.trim()) {
      newErrors.url = 'Target URL is required.'
    } else {
      try {
        const parsedUrl = new URL(url)

        if (
          parsedUrl.protocol !== 'http:' &&
          parsedUrl.protocol !== 'https:'
        ) {
          newErrors.url = 'Only HTTP and HTTPS URLs are allowed.'
        }
      } catch {
        newErrors.url = 'Please enter a valid URL.'
      }
    }

    function validateJson(value, fieldName, fieldLabel) {
      try {
        const parsed = JSON.parse(value)

        if (
          parsed === null ||
          typeof parsed !== 'object' ||
          Array.isArray(parsed)
        ) {
          newErrors[fieldName] =
            `${fieldLabel} must be a JSON object.`
        }
      } catch {
        newErrors[fieldName] =
          `${fieldLabel} must contain valid JSON.`
      }
    }

    if (queryParams.trim()) {
      validateJson(queryParams, 'queryParams', 'Query parameters')
    } else {
      delete newErrors.queryParams
    }

    if (requestBody.trim()) {
      validateJson(requestBody, 'requestBody', 'Request body')
    }

    if (
      !Number.isInteger(Number(timeout)) ||
      Number(timeout) < 1000 ||
      Number(timeout) > 60000
    ) {
      newErrors.timeout =
        'Timeout must be between 1000 and 60000 milliseconds.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  async function handleRunTest(event) {
    event.preventDefault()
    setResult('')
    setStatusMessage('')

    if (!validateForm()) {
      setResult('Please enter valid data.')
      return
    }

    // Build target URL with query parameters if provided
    let finalUrl = url.trim()
    try {
      if (queryParams.trim()) {
        const parsedParams = JSON.parse(queryParams)
        const paramKeys = Object.keys(parsedParams)
        if (paramKeys.length > 0) {
          const urlObj = new URL(finalUrl)
          paramKeys.forEach((key) => {
            urlObj.searchParams.append(key, parsedParams[key])
          })
          finalUrl = urlObj.toString()
        }
      }
    } catch (e) {
      console.error('Error appending query parameters', e)
    }

    const testRequest = {
      testName: testName.trim(),
      testType,
      description: description.trim(),
      targetUrl: finalUrl,
      method,
      headers: fixedHeaders,
      queryParameters: queryParams.trim() ? JSON.parse(queryParams) : {},
      requestBody: requestBody.trim() ? JSON.parse(requestBody) : null,
      timeout: Number(timeout)
    }

    setIsLoading(true)
    setStatusMessage('Queueing test to background tasks...')

    try {
      const response = await fetch('http://localhost:8080/api/tests/run-async', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testRequest),
      })

      if (response.ok) {
        const task = await response.json()
        setStatusMessage(
          `Test queued successfully! Report ID: ${task.reportId}. You can run another test or view live progress in Background Tasks.`
        )
      } else {
        setStatusMessage('Failed to queue async test.')
      }
    } catch (error) {
      console.error('API execution error:', error)
      setStatusMessage(`Execution Failed: Could not connect to backend server (${error.message}).`)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="test-runner-page">

      <div className="page-heading">
        <h1>Test Runner</h1>
        <p>Configure and start a test execution.</p>
      </div>

      <section className="content-card test-form-card">

        <h2>Configure Test</h2>
        <p>Enter the details below to prepare your API test.</p>

        <form onSubmit={handleRunTest} noValidate>

          <label htmlFor="testName">Test Name *</label>
          <input
            id="testName"
            type="text"
            placeholder="e.g. Student API Test"
            value={testName}
            maxLength={100}
            onChange={(event) => setTestName(event.target.value)}
          />
          {errors.testName && <small className="error">{errors.testName}</small>}

          <label htmlFor="testType">Test Type *</label>
          <select
            id="testType"
            value={testType}
            onChange={(event) => setTestType(event.target.value)}
          >
            <option value="Functional Testing">Functional Testing</option>
            <option value="Status Code Testing">Status Code Testing</option>
            <option value="Response Time Testing">Response Time Testing</option>
          </select>

          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            rows="3"
            placeholder="Describe what this test should check..."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />

          <hr />

          <h3>Request Details</h3>

          <label htmlFor="url">Target URL *</label>
          <input
            id="url"
            type="url"
            placeholder="http://localhost:9000/api/student/update/4"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
          />
          {errors.url && <small className="error">{errors.url}</small>}

          <label htmlFor="method">Request Method *</label>
          <select
            id="method"
            value={method}
            onChange={(event) => setMethod(event.target.value)}
          >
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="PATCH">PATCH</option>
            <option value="DELETE">DELETE</option>
          </select>

          {/* Locked default headers display */}
          <label>Headers (Default & Immutable)</label>
          <div className="locked-header-box" style={{ padding: '8px', background: '#ffff', color: '#000000', borderRadius: '10px', marginBottom: '15px', fontFamily: 'monospace' }}>
            {'{ "Content-Type": "application/json" }'}
          </div>

          <label htmlFor="queryParams">Query Parameters (JSON)</label>
          <textarea
            id="queryParams"
            rows="3"
            value={queryParams}
            onChange={(event) => setQueryParams(event.target.value)}
            placeholder='{"id": "1"}'
          />
          {errors.queryParams && <small className="error">{errors.queryParams}</small>}

          <label htmlFor="requestBody">Request Body (JSON)</label>
          <textarea
            id="requestBody"
            rows="5"
            value={requestBody}
            onChange={(event) => setRequestBody(event.target.value)}
            placeholder='{"name": "Neeraj", "email": "test@example.com"}'
          />
          {errors.requestBody && <small className="error">{errors.requestBody}</small>}

          <label htmlFor="timeout">Timeout (Milliseconds) *</label>
          <input
            id="timeout"
            type="number"
            min="1000"
            max="60000"
            step="1"
            value={timeout}
            onChange={(event) => setTimeoutValue(event.target.value)}
          />
          {errors.timeout && <small className="error">{errors.timeout}</small>}

          <button type="submit" className="primary-btn" disabled={isLoading}>
            {isLoading ? 'Queueing Test...' : 'Run Test'}
          </button>

        </form>

        {result && (
          <div className="test-result" role="alert" style={{ marginTop: '15px', color: '#b91c1c' }}>
            {result}
          </div>
        )}

        {statusMessage && (
          <div className="test-status-msg" role="status" style={{ marginTop: '15px', padding: '10px', background: '#dcfce7', color: '#15803d', borderRadius: '6px' }}>
            {statusMessage}
          </div>
        )}

        <small className="demo-note">
          Connected to Spring Boot asynchronous background runner.
        </small>

      </section>
    </div>
  )
}

export default TestRunner