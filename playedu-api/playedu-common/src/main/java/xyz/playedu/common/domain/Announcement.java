package xyz.playedu.common.domain;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.io.Serializable;
import java.util.Date;

@TableName(value = "announcements")
@Data
public class Announcement implements Serializable {
    @TableId(type = IdType.AUTO)
    private Integer id;

    private String title;

    private String content;

    private Integer adminId;

    private Integer isShow;

    private Date createdAt;

    private Date updatedAt;
}
