# NotebookControllerApi

All URIs are relative to *http://localhost:5000/api*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**createEntry**](#createentry) | **POST** /v1/notebooks/entries | |
|[**deleteEntry**](#deleteentry) | **DELETE** /v1/notebooks/entries/{entryId} | |
|[**getEntries**](#getentries) | **GET** /v1/notebooks/entries | |
|[**getReadyEntries**](#getreadyentries) | **GET** /v1/notebooks/entries/ready | |
|[**getStatistics**](#getstatistics) | **GET** /v1/notebooks/statistics | |
|[**loadVocabBank**](#loadvocabbank) | **GET** /v1/notebooks/vocab-bank | |
|[**updateEntryStatus**](#updateentrystatus) | **PATCH** /v1/notebooks/entries/{entryId}/status | |

# **createEntry**
> ApiResponseNotebookEntryResponse createEntry(createNotebookEntryRequest)


### Example

```typescript
import {
    NotebookControllerApi,
    Configuration,
    CreateNotebookEntryRequest
} from './api';

const configuration = new Configuration();
const apiInstance = new NotebookControllerApi(configuration);

let createNotebookEntryRequest: CreateNotebookEntryRequest; //

const { status, data } = await apiInstance.createEntry(
    createNotebookEntryRequest
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **createNotebookEntryRequest** | **CreateNotebookEntryRequest**|  | |


### Return type

**ApiResponseNotebookEntryResponse**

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

# **deleteEntry**
> ApiResponseVoid deleteEntry()


### Example

```typescript
import {
    NotebookControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new NotebookControllerApi(configuration);

let entryId: string; // (default to undefined)

const { status, data } = await apiInstance.deleteEntry(
    entryId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **entryId** | [**string**] |  | defaults to undefined|


### Return type

**ApiResponseVoid**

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

# **getEntries**
> ApiResponseNotebookEntryPageResponse getEntries()


### Example

```typescript
import {
    NotebookControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new NotebookControllerApi(configuration);

let page: number; // (optional) (default to 0)
let size: number; // (optional) (default to 20)
let keyword: string; // (optional) (default to undefined)
let currentLevel: Array<number>; // (optional) (default to undefined)
let status: Array<string>; // (optional) (default to undefined)
let cefrLevel: Array<string>; // (optional) (default to undefined)

const { status, data } = await apiInstance.getEntries(
    page,
    size,
    keyword,
    currentLevel,
    status,
    cefrLevel
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **page** | [**number**] |  | (optional) defaults to 0|
| **size** | [**number**] |  | (optional) defaults to 20|
| **keyword** | [**string**] |  | (optional) defaults to undefined|
| **currentLevel** | **Array&lt;number&gt;** |  | (optional) defaults to undefined|
| **status** | **Array&lt;string&gt;** |  | (optional) defaults to undefined|
| **cefrLevel** | **Array&lt;string&gt;** |  | (optional) defaults to undefined|


### Return type

**ApiResponseNotebookEntryPageResponse**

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

# **getReadyEntries**
> ApiResponseReadyNotebookEntryPageResponse getReadyEntries()


### Example

```typescript
import {
    NotebookControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new NotebookControllerApi(configuration);

let page: number; // (optional) (default to 0)
let size: number; // (optional) (default to 20)
let keyword: string; // (optional) (default to undefined)

const { status, data } = await apiInstance.getReadyEntries(
    page,
    size,
    keyword
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **page** | [**number**] |  | (optional) defaults to 0|
| **size** | [**number**] |  | (optional) defaults to 20|
| **keyword** | [**string**] |  | (optional) defaults to undefined|


### Return type

**ApiResponseReadyNotebookEntryPageResponse**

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

# **getStatistics**
> ApiResponseNotebookStatisticsResponse getStatistics()


### Example

```typescript
import {
    NotebookControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new NotebookControllerApi(configuration);

const { status, data } = await apiInstance.getStatistics();
```

### Parameters
This endpoint does not have any parameters.


### Return type

**ApiResponseNotebookStatisticsResponse**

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

# **loadVocabBank**
> ApiResponseNotebookVocabBankPageResponse loadVocabBank()


### Example

```typescript
import {
    NotebookControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new NotebookControllerApi(configuration);

let page: number; // (optional) (default to 0)
let size: number; // (optional) (default to 20)
let keyword: string; // (optional) (default to undefined)
let cefrLevels: Array<string>; // (optional) (default to undefined)

const { status, data } = await apiInstance.loadVocabBank(
    page,
    size,
    keyword,
    cefrLevels
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **page** | [**number**] |  | (optional) defaults to 0|
| **size** | [**number**] |  | (optional) defaults to 20|
| **keyword** | [**string**] |  | (optional) defaults to undefined|
| **cefrLevels** | **Array&lt;string&gt;** |  | (optional) defaults to undefined|


### Return type

**ApiResponseNotebookVocabBankPageResponse**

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

# **updateEntryStatus**
> ApiResponseUpdateNotebookEntryResponse updateEntryStatus()


### Example

```typescript
import {
    NotebookControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new NotebookControllerApi(configuration);

let entryId: string; // (default to undefined)

const { status, data } = await apiInstance.updateEntryStatus(
    entryId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **entryId** | [**string**] |  | defaults to undefined|


### Return type

**ApiResponseUpdateNotebookEntryResponse**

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

