#include <xi/xi_pose.hpp>
#include <xi/xi_pack_abi.hpp>
#include <cstdio>

#define CHECK(x) do { if (!(x)) { std::fprintf(stderr, "%d: %s\n", __LINE__, #x); return 1; } } while (0)

int main() {
    using namespace xi::pose;
    Affine shift{1,0,4,0,1,6}, turn{0,-1,0,1,0,0};
    auto a = compose(shift, turn);
    auto q = apply(a, {2,3});
    CHECK(q.x == 1 && q.y == 8);
    auto back = apply(invert(a).value(), q);
    CHECK(back.x == 2 && back.y == 3);
    CHECK(!invert({1,2,0,2,4,0}));

    Pose p{a,"cam2","teach0",0.8};
    auto fi = xi::pack_v1_iface();
    xi::PackOut out(fi);
    CHECK(write(out,"part",p));
    CHECK(write(out,"other",Pose{shift,"frame","r",1}));
    auto h = out.seal();
    xi::PackIn in(fi,h);
    auto copy = read(in,"part");
    CHECK(copy && copy->ref == "teach0" && copy->score == 0.8 && copy->target == "cam2");
    CHECK(apply(copy->to_cur,{2,3}).x == 1);
    auto other = read(in,"other");
    CHECK(other && other->target == "frame" && !read(in,"missing"));
    fi->release(h);

    xi::PackOut bad(fi);
    CHECK(write(bad,"part",p));
    bad.fault("no_blob","cam2");
    h = bad.seal();
    CHECK(!read(xi::PackIn(fi,h),"part"));
    fi->release(h);

    xi::PackOut unsuccessful(fi);
    unsuccessful.boolean("pose/p/ok",false).str("pose/p/target","frame")
                .str("pose/p/ref","r").f64("pose/p/score",1);
    xi::mp::Writer identity;
    identity.array(6);
    for (double v : {1.,0.,0.,0.,1.,0.}) identity.float_(v);
    unsuccessful.mp("pose/p/to_cur",identity.bytes().data(),identity.bytes().size());
    h = unsuccessful.seal();
    CHECK(!read(xi::PackIn(fi,h),"p"));
    fi->release(h);

    xi::PackOut malformed(fi);
    malformed.str("pose/p/target","frame").str("pose/p/ref","r")
             .f64("pose/p/score",1).boolean("pose/p/ok",true);
    xi::mp::Writer short_array;
    short_array.array(1);
    short_array.float_(1);
    malformed.mp("pose/p/to_cur",short_array.bytes().data(),short_array.bytes().size());
    h = malformed.seal();
    CHECK(!read(xi::PackIn(fi,h),"p"));
    fi->release(h);
    CHECK(!valid_name("a/b") && !valid_name(""));
    xi::PackOut invalid(fi);
    CHECK(!write(invalid,"part",Pose{{1,2,0,2,4,0},"frame","r",1}));
    h = invalid.seal();
    CHECK(xi::PackIn(fi,h).is_fault());
    fi->release(h);

    auto roi = parse_roi(xi::Json::parse(R"({"target":"cam2","shape":"rect","x":1,"y":1,"w":2,"h":3,"follow":"part"})"));
    CHECK(roi && roi->follow == "part");
    auto r = transform(*roi,p);
    CHECK(r && r->points.size() == 4 && r->contains({1,8}) && !r->contains({4,8}));
    CHECK(r->fits(4,10) && !r->fits(3,10) && !r->fits(4,9));
    p.target = "frame";
    CHECK(!transform(*roi,p));
    auto circle = parse_roi(xi::Json::parse(R"({"target":"frame","shape":"circle","cx":0,"cy":0,"r":2})"));
    CHECK(circle && circle->follow.empty());
    p.to_cur = {2,1,5,0,1,3};
    auto ellipse = transform(*circle,p);
    CHECK(ellipse && ellipse->contains({9,3}) && !ellipse->contains({5,5}));
    CHECK(ellipse->fits(10,6) && !ellipse->fits(9,6));
    auto rr = parse_roi(xi::Json::parse(R"({"target":"frame","shape":"rrect","cx":4,"cy":4,"w":6,"h":2,"a":1.57079632679})"));
    CHECK(rr && rr->contains({4,6}) && !rr->contains({6,4}));
    auto tri = parse_roi(xi::Json::parse(R"({"target":"frame","shape":"poly","pts":[0,0,4,0,0,4]})"));
    CHECK(tri && tri->contains({2,2}) && !tri->contains({3,3}));
    auto sheared = transform(*tri,p);
    CHECK(sheared && sheared->contains({8,4}) && !sheared->contains({6,6}));
    CHECK(!parse_roi(xi::Json::parse(R"({"target":"frame","shape":"rect","x":0,"y":0,"w":0,"h":1})")));
    CHECK(!parse_roi(xi::Json::parse(R"({"target":"frame","shape":"circle","cx":0,"cy":0,"r":1,"follow":false})")));
    CHECK(!parse_roi(xi::Json::parse(R"({"target":"frame","shape":"poly","pts":[0,0,1]})")));
    return 0;
}
