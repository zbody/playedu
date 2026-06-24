package xyz.playedu.api.controller.frontend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import xyz.playedu.common.domain.Announcement;
import xyz.playedu.common.service.AnnouncementService;
import xyz.playedu.common.types.JsonResponse;

import java.util.HashMap;
import java.util.List;

@RestController
@RequestMapping("/api/v1/announcement")
public class AnnouncementController {

    @Autowired
    private AnnouncementService announcementService;

    @GetMapping("/latest")
    public JsonResponse latest() {
        List<Announcement> list = announcementService
                .lambdaQuery()
                .eq(Announcement::getIsShow, 1)
                .orderByDesc(Announcement::getId)
                .last("LIMIT 5")
                .list();
        return JsonResponse.data(list);
    }

    @GetMapping("/index")
    public JsonResponse index(
            @RequestParam(name = "page", defaultValue = "1") Integer page,
            @RequestParam(name = "size", defaultValue = "10") Integer size) {
        List<Announcement> list = announcementService
                .lambdaQuery()
                .eq(Announcement::getIsShow, 1)
                .orderByDesc(Announcement::getId)
                .page(new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(page, size))
                .getRecords();
        long total = announcementService
                .lambdaQuery()
                .eq(Announcement::getIsShow, 1)
                .count();
        HashMap<String, Object> data = new HashMap<>();
        data.put("data", list);
        data.put("total", total);
        return JsonResponse.data(data);
    }

    @GetMapping("/{id}")
    public JsonResponse detail(@PathVariable Integer id) {
        Announcement announcement = announcementService.getById(id);
        if (announcement == null || announcement.getIsShow() != 1) {
            return JsonResponse.error("公告不存在");
        }
        return JsonResponse.data(announcement);
    }
}
