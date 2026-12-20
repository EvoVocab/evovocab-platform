# StudySessionResponse


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**sessionId** | **string** |  | [optional] [default to undefined]
**completedAt** | **string** |  | [optional] [default to undefined]
**status** | **string** |  | [optional] [default to undefined]
**targetWordCount** | **number** |  | [optional] [default to undefined]
**actualWordCount** | **number** |  | [optional] [default to undefined]
**completedWordCount** | **number** |  | [optional] [default to undefined]
**currentQueueIndex** | **number** |  | [optional] [default to undefined]
**attempts** | [**Array&lt;SessionAnswerAttemptResponse&gt;**](SessionAnswerAttemptResponse.md) |  | [optional] [default to undefined]
**createdAt** | **string** |  | [optional] [default to undefined]
**updatedAt** | **string** |  | [optional] [default to undefined]
**pausedAt** | **string** |  | [optional] [default to undefined]

## Example

```typescript
import { StudySessionResponse } from './api';

const instance: StudySessionResponse = {
    sessionId,
    completedAt,
    status,
    targetWordCount,
    actualWordCount,
    completedWordCount,
    currentQueueIndex,
    attempts,
    createdAt,
    updatedAt,
    pausedAt,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
