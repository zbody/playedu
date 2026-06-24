package xyz.playedu.api.controller.backend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import xyz.playedu.api.request.backend.AnnouncementRequest;
import xyz.playedu.common.annotation.Log;
import xyz.playedu.common.constant.BusinessTypeConstant;
import xyz.playedu.common.context.BCtx;
import xyz.playedu.common.domain.Announcement;
import xyz.playedu.common.exception.NotFoundException;
import xyz.playedu.common.service.AnnouncementService;
import xyz.playedu.common.types.JsonResponse;

import java.util.HashMap;

@RestController
@RequestMapping("/backend/v1/announcement")
public class AnnouncementController {

    @Autowired
    private AnnouncementService announcementService;

    @GetMapping("/index")
    @Log(title = "公告-列表", businessType = BusinessTypeConstant.GET)
    public JsonResponse index(
            @RequestParam(name = "page", defaultValue = "1") Integer page,
            @RequestParam(name = "size", defaultValue = "10") Integer size,
            @RequestParam(name = "title", defaultValue = "") String title) {
        HashMap<String, Object> data = new HashMap<>();
        data.put("data", announcementService.paginate(page, size, title));
        data.put("total", announcementService.total(title));
        return JsonResponse.data(data);
    }

    @PostMapping("/create")
    @Log(title = "公告-新建", businessType = BusinessTypeConstant.INSERT)
    public JsonResponse store(@RequestBody @Validated AnnouncementRequest req) {
        announcementService.create(req.getTitle(), req.getContent(), BCtx.getId(), req.getIsShow());
        return JsonResponse.success();
    }

    @GetMapping("/{id}")
    @Log(title = "公告-详情", businessType = BusinessTypeConstant.GET)
    public JsonResponse edit(@PathVariable Integer id) throws NotFoundException {
        return JsonResponse.data(announcementService.findOrFail(id));
    }

    @PutMapping("/{id}")
    @Log(title = "公告-编辑", businessType = BusinessTypeConstant.UPDATE)
    public JsonResponse update(@PathVariable Integer id, @RequestBody @Validated AnnouncementRequest req) throws NotFoundException {
        Announcement announcement = announcementService.findOrFail(id);
        announcementService.update(announcement, req.getTitle(), req.getContent(), req.getIsShow());
        return JsonResponse.success();
    }

    @DeleteMapping("/{id}")
    @Log(title = "公告-删除", businessType = BusinessTypeConstant.DELETE)
    public JsonResponse destroy(@PathVariable Integer id) throws NotFoundException {
        announcementService.findOrFail(id);
        announcementService.removeById(id);
        return JsonResponse.success();
    }
}
