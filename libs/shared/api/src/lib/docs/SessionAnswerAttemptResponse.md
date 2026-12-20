# SessionAnswerAttemptResponse


## Properties

Name | Type | Description | Notes
------------ | ------------- | ------------- | -------------
**id** | **string** |  | [optional] [default to undefined]
**sessionWordId** | **string** |  | [optional] [default to undefined]
**word** | **string** |  | [optional] [default to undefined]
**attemptNumber** | **number** |  | [optional] [default to undefined]
**questionType** | **string** |  | [optional] [default to undefined]
**prompt** | **string** |  | [optional] [default to undefined]
**isAudioPrompt** | **boolean** |  | [optional] [default to undefined]
**distractors** | **Array&lt;string&gt;** |  | [optional] [default to undefined]
**hintPattern** | **string** |  | [optional] [default to undefined]
**userAnswer** | **string** |  | [optional] [default to undefined]
**correctAnswer** | **string** |  | [optional] [default to undefined]
**isCorrect** | **boolean** |  | [optional] [default to undefined]
**accuracyRate** | **number** |  | [optional] [default to undefined]
**answeredAt** | **string** |  | [optional] [default to undefined]
**scoreBefore** | **number** |  | [optional] [default to undefined]
**scoreAfter** | **number** |  | [optional] [default to undefined]

## Example

```typescript
import { SessionAnswerAttemptResponse } from './api';

const instance: SessionAnswerAttemptResponse = {
    id,
    sessionWordId,
    word,
    attemptNumber,
    questionType,
    prompt,
    isAudioPrompt,
    distractors,
    hintPattern,
    userAnswer,
    correctAnswer,
    isCorrect,
    accuracyRate,
    answeredAt,
    scoreBefore,
    scoreAfter,
};
```

[[Back to Model list]](../README.md#documentation-for-models) [[Back to API list]](../README.md#documentation-for-api-endpoints) [[Back to README]](../README.md)
