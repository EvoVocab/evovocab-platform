# SubmitAnswerResponse


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**isCorrect** | **boolean** |  | [optional] [default to undefined]
**correctAnswer** | **string** |  | [optional] [default to undefined]
**attempt** | [**SessionAnswerAttemptResponse**](SessionAnswerAttemptResponse.md) |  | [optional] [default to undefined]
**nextAttempt** | [**SessionAnswerAttemptResponse**](SessionAnswerAttemptResponse.md) |  | [optional] [default to undefined]
**session** | [**SessionState**](SessionState.md) |  | [optional] [default to undefined]

## Example

```typescript
import { SubmitAnswerResponse } from './api';

const instance: SubmitAnswerResponse = {
    isCorrect,
    correctAnswer,
    attempt,
    nextAttempt,
    session,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
