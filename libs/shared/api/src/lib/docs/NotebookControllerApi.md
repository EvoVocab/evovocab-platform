# NotebookControllerApi

All URIs are relative to *http://localhost:5000/api*

|Method | HTTP request | Description|
|------------- | ------------- | -------------|
|[**loadVocabBank**](#loadvocabbank) | **GET** /v1/notebooks/vocab-bank | |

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

No authorization required

### HTTP request headers

 - **Content-Type**: Not defined
 - **Accept**: */*


### HTTP response details
| Status code | Description | Response headers |
|-------------|-------------|------------------|
|**200** | OK |  -  |

[[Back to top]](#) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to Model list]](../README.md#documentation-for-models) [[Back to README]](../README.md)

