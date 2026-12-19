# StudySessionControllerApi

All URIs are relative to *http://localhost:5000/api*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**cancelStudySession**](#cancelstudysession) | **POST** /v1/study-sessions/cancel | |
|[**getStudySessionAttempts**](#getstudysessionattempts) | **GET** /v1/study-sessions/{sessionId} | |
|[**getStudySessions**](#getstudysessions) | **GET** /v1/study-sessions | |
|[**initStudySession**](#initstudysession) | **POST** /v1/sessions/init | |
|[**pauseStudySession**](#pausestudysession) | **POST** /v1/study-sessions/pause | |
|[**resumeStudySession**](#resumestudysession) | **POST** /v1/study-sessions/resume | |
|[**submitAnswer**](#submitanswer) | **POST** /v1/study-sessions/attempts/answer | |

# **cancelStudySession**
> ApiResponseVoid cancelStudySession(cancelStudySessionRequest)


### Example

```typescript
import {
    StudySessionControllerApi,
    Configuration,
    CancelStudySessionRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new StudySessionControllerApi(configuration);

let cancelStudySessionRequest: CancelStudySessionRequest; //

const { status, data } = await apiInstance.cancelStudySession(
    cancelStudySessionRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **cancelStudySessionRequest** | **CancelStudySessionRequest**|  | |


### Return type

**ApiResponseVoid**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*, application/problem+json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |
|**422** | Dữ liệu không hợp lệ |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getStudySessionAttempts**
> ApiResponseStudySessionResponse getStudySessionAttempts()


### Example

```typescript
import {
    StudySessionControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new StudySessionControllerApi(configuration);

let sessionId: string; // (default to undefined)

const { status, data } = await apiInstance.getStudySessionAttempts(
    sessionId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **sessionId** | [**string**] |  | defaults to undefined|


### Return type

**ApiResponseStudySessionResponse**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **getStudySessions**
> ApiResponseStudySessionPageResponse getStudySessions()


### Example

```typescript
import {
    StudySessionControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new StudySessionControllerApi(configuration);

let page: number; // (optional) (default to 0)
let size: number; // (optional) (default to 20)
let status: Array<string>; // (optional) (default to undefined)
let fromDate: string; // (optional) (default to undefined)
let toDate: string; // (optional) (default to undefined)

const { status, data } = await apiInstance.getStudySessions(
    page,
    size,
    status,
    fromDate,
    toDate
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **page** | [**number**] |  | (optional) defaults to 0|
| **size** | [**number**] |  | (optional) defaults to 20|
| **status** | **Array&lt;string&gt;** |  | (optional) defaults to undefined|
| **fromDate** | [**string**] |  | (optional) defaults to undefined|
| **toDate** | [**string**] |  | (optional) defaults to undefined|


### Return type

**ApiResponseStudySessionPageResponse**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **initStudySession**
> ApiResponseStudySessionResponse initStudySession(initStudySessionRequest)


### Example

```typescript
import {
    StudySessionControllerApi,
    Configuration,
    InitStudySessionRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new StudySessionControllerApi(configuration);

let initStudySessionRequest: InitStudySessionRequest; //

const { status, data } = await apiInstance.initStudySession(
    initStudySessionRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **initStudySessionRequest** | **InitStudySessionRequest**|  | |


### Return type

**ApiResponseStudySessionResponse**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*, application/problem+json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |
|**422** | Dữ liệu không hợp lệ |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **pauseStudySession**
> ApiResponseVoid pauseStudySession(pauseStudySessionRequest)


### Example

```typescript
import {
    StudySessionControllerApi,
    Configuration,
    PauseStudySessionRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new StudySessionControllerApi(configuration);

let pauseStudySessionRequest: PauseStudySessionRequest; //

const { status, data } = await apiInstance.pauseStudySession(
    pauseStudySessionRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **pauseStudySessionRequest** | **PauseStudySessionRequest**|  | |


### Return type

**ApiResponseVoid**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*, application/problem+json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |
|**422** | Dữ liệu không hợp lệ |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **resumeStudySession**
> ApiResponseVoid resumeStudySession(resumeStudySessionRequest)


### Example

```typescript
import {
    StudySessionControllerApi,
    Configuration,
    ResumeStudySessionRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new StudySessionControllerApi(configuration);

let resumeStudySessionRequest: ResumeStudySessionRequest; //

const { status, data } = await apiInstance.resumeStudySession(
    resumeStudySessionRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **resumeStudySessionRequest** | **ResumeStudySessionRequest**|  | |


### Return type

**ApiResponseVoid**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*, application/problem+json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |
|**422** | Dữ liệu không hợp lệ |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **submitAnswer**
> ApiResponseSessionAnswerAttemptResponse submitAnswer(submitAnswerRequest)


### Example

```typescript
import {
    StudySessionControllerApi,
    Configuration,
    SubmitAnswerRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new StudySessionControllerApi(configuration);

let submitAnswerRequest: SubmitAnswerRequest; //

const { status, data } = await apiInstance.submitAnswer(
    submitAnswerRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **submitAnswerRequest** | **SubmitAnswerRequest**|  | |


### Return type

**ApiResponseSessionAnswerAttemptResponse**

### Authorization

[bearerAuth](../README.md#bearerAuth)

### HTTP request headers

 - **Content-Type**: application/json
 - **Accept**: */*, application/problem+json


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |
|**422** | Dữ liệu không hợp lệ |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

