package xyz.playedu.common.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import org.apache.ibatis.annotations.Mapper;
import xyz.playedu.common.domain.Announcement;

@Mapper
public interface AnnouncementMapper extends BaseMapper<Announcement> {
}
