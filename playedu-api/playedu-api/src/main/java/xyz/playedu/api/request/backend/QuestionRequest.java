package xyz.playedu.api.request.backend;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.util.List;

@Data
public class QuestionRequest {
    @JsonProperty("category_id")
    private Integer categoryId;

    @NotBlank(message = "题型不能为空")
    private String type;

    @NotBlank(message = "题目内容不能为空")
    private String title;

    private String answer;
    private String analysis;
    private Integer score = 1;
    private Integer sort = 0;

    private List<OptionItem> options;

    @Data
    public static class OptionItem {
        private String label;
        private String content;
        private Integer isCorrect = 0;
    }
}
