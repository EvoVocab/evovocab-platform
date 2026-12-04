# VocabularyControllerApi

All URIs are relative to *http://localhost:5000/api*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**findById**](#findbyid) | **GET** /v1/vocabs/{id} | |
|[**findWordFamily**](#findwordfamily) | **GET** /v1/vocabs/word_families/{vocab_id} | |
|[**search**](#search) | **GET** /v1/vocabs/search | |

# **findById**
> ApiResponseDtoVocabularyDetail findById()


### Example

```typescript
import {
    VocabularyControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new VocabularyControllerApi(configuration);

let id: number; // (default to undefined)

const { status, data } = await apiInstance.findById(
    id
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **id** | [**number**] |  | defaults to undefined|


### Return type

**ApiResponseDtoVocabularyDetail**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **findWordFamily**
> ApiResponseDtoListVocabulary findWordFamily()


### Example

```typescript
import {
    VocabularyControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new VocabularyControllerApi(configuration);

let vocabId: number; // (default to undefined)

const { status, data } = await apiInstance.findWordFamily(
    vocabId
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **vocabId** | [**number**] |  | defaults to undefined|


### Return type

**ApiResponseDtoListVocabulary**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

# **search**
> ApiResponseDtoListVocabulary search()


### Example

```typescript
import {
    VocabularyControllerApi,
    Configuration
} from './api';

const configuration = new Configuration();
const apiInstance = new VocabularyControllerApi(configuration);

let keyword: string; // (default to undefined)
let limit: number; // (optional) (default to undefined)

const { status, data } = await apiInstance.search(
    keyword,
    limit
);
```

### Parameters

|Name | Type | Description  | Notes|
|------------- | ------------- | ------------- | -------------|
| **keyword** | [**string**] |  | defaults to undefined|
| **limit** | [**number**] |  | (optional) defaults to undefined|


### Return type

**ApiResponseDtoListVocabulary**

### Authorization

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

