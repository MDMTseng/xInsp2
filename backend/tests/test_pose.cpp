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

    // several matches: pose/<name>/match/<i>/ next to the best one at pose/<name>/
    xi::PackOut many(fi);
    CHECK(write(many,"part",p));
    CHECK(write_match(many,"part",0,p));
    CHECK(write_match(many,"part",1,Pose{shift,"cam2","teach0",0.5}));
    CHECK(write_match(many,"part",2,Pose{turn,"cam2","teach0",0.3}));
    h = many.seal();
    {
        xi::PackIn mi(fi,h);
        CHECK(match_count(mi,"part") == 3 && match_count(mi,"other") == 0);
        CHECK(match_count(mi,"part/match") == 0);
        auto m1 = read_match(mi,"part",1);
        CHECK(m1 && m1->score == 0.5 && apply(m1->to_cur,{0,0}).x == 4);
        CHECK(read_match(mi,"part",2) && !read_match(mi,"part",3) && !read_match(mi,"part",-1));
        CHECK(!read_match(mi,"a/b",0) && !read(mi,"part/match/0"));
        CHECK(read(mi,"part")->score == 0.8);
    }
    fi->release(h);
    xi::PackOut gap(fi);
    CHECK(write_match(gap,"g",0,p) && write_match(gap,"g",2,p));
    gap.boolean("pose/h/match/0/ok",false);
    h = gap.seal();
    {
        xi::PackIn gi(fi,h);
        CHECK(match_count(gi,"g") == 1 && read_match(gi,"g",2));   // count stops at the gap
        CHECK(match_count(gi,"h") == 1 && !read_match(gi,"h",0));  // present but not ok
    }
    fi->release(h);
    // flipped: derived from det(to_cur) < 0, written as flipped:true, checked on read
    Affine mirror{-1,0,10,0,1,0};
    const Pose mp_{mirror,"frame","r",1};
    xi::PackOut fl(fi);
    CHECK(mp_.flipped() && !p.flipped());
    CHECK(write(fl,"m",mp_) && write_match(fl,"m",0,mp_));
    CHECK(write(fl,"n",p));
    h = fl.seal();
    {
        xi::PackIn f(fi,h);
        CHECK(f.boolean("pose/m/flipped").value_or(false) && f.boolean("pose/m/match/0/flipped").value_or(false));
        CHECK(!f.has("pose/n/flipped"));
        CHECK(read(f,"m") && read(f,"m")->flipped() && read_match(f,"m",0)->flipped());
        CHECK(read(f,"n") && !read(f,"n")->flipped());
    }
    fi->release(h);
    xi::PackOut lie(fi);                          // flipped disagrees with to_cur -> rejected
    CHECK(write(lie,"n",p));
    lie.boolean("pose/n/flipped",true);
    h = lie.seal();
    CHECK(!read(xi::PackIn(fi,h),"n"));
    fi->release(h);
    xi::PackOut old(fi);                          // mirrored without the field: still read
    {
        xi::mp::Writer w; w.array(6);
        for (double v : {-1.,0.,10.,0.,1.,0.}) w.float_(v);
        old.mp("pose/o/to_cur",w.bytes().data(),w.bytes().size()).str("pose/o/target","frame")
           .str("pose/o/ref","r").f64("pose/o/score",1).boolean("pose/o/ok",true);
    }
    h = old.seal();
    CHECK(read(xi::PackIn(fi,h),"o") && read(xi::PackIn(fi,h),"o")->flipped());
    fi->release(h);

    // bind(): the consumer block (read follow, check target, fault)
    {
        xi::PackOut src(fi);
        CHECK(write(src,"part",p));                  // p.target == "cam2"
        src.boolean("pose/bad/ok",true);             // ok present, rest missing
        auto sh = src.seal();
        xi::PackIn sin(fi,sh);
        const char* why = "x";
        xi::PackOut o1(fi);
        auto fixed = bind(sin,o1,"","cam2",&why);
        CHECK(fixed && !why && fixed->target == "cam2" && fixed->ref.empty());
        CHECK(apply(fixed->to_cur,{3,4}).x == 3 && apply(fixed->to_cur,{3,4}).y == 4);
        auto good = bind(sin,o1,"part","cam2",&why);
        CHECK(good && !why && good->ref == "teach0");
        auto h1 = o1.seal();
        CHECK(!xi::PackIn(fi,h1).is_fault());
        fi->release(h1);
        struct Case { const char* follow; const char* target; const char* code; };
        const Case cases[] = {{"missing","cam2",xi::contract::kMissingInput},
                              {"bad","cam2",kInvalidPose},
                              {"a/b","cam2",kInvalidPose},
                              {"part","frame",kTargetMismatch}};
        for (const Case& c : cases) {
            xi::PackOut o(fi);
            CHECK(!bind(sin,o,c.follow,c.target,&why));
            CHECK(why && std::string(why) == c.code);
            auto hh = o.seal();
            CHECK(xi::PackIn(fi,hh).is_fault());
            fi->release(hh);
        }
        xi::PackOut o2(fi);
        CHECK(!bind(sin,o2,"missing","cam2"));       // why is optional
        std::string why_text;
        xi::PackOut o3(fi);
        CHECK(!xi::pose::bind(sin,o3,"part","frame",nullptr,&why_text));
        CHECK(why_text == "pose 'part' is for 'cam2', not 'frame'");
        auto h3 = o3.seal();
        fi->release(h3);
        auto h2 = o2.seal();
        CHECK(xi::PackIn(fi,h2).is_fault());
        fi->release(h2);
        fi->release(sh);
    }

    xi::PackOut badm(fi);
    CHECK(!write_match(badm,"a/b",0,p));
    h = badm.seal();
    CHECK(xi::PackIn(fi,h).is_fault() && match_count(xi::PackIn(fi,h),"g") == 0);
    fi->release(h);
    xi::PackOut faulted(fi);
    CHECK(write_match(faulted,"g",0,p));
    faulted.fault("no_match","cam2");
    h = faulted.seal();
    CHECK(match_count(xi::PackIn(fi,h),"g") == 0 && !read_match(xi::PackIn(fi,h),"g",0));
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
