import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import * as fontStyles from "../styles/fontStyles.js"
import { baseLayout } from "../styles/layout.js";

const Introduction = () => {
    return (
        <div className="h-full w-[80%] flex my-14 mx-12 flex-row box-border gap-4">
            <div className="flex flex-col box-border gap-6">
                <h1 className={fontStyles.bodyHeader}>
                    ABOUT
                </h1>
                <h1 className={fontStyles.bodyTitle}>
                    Our Story
                </h1>
                <p className={fontStyles.bodyText}>
                    <span className={`${fontStyles.bodyTextBold}`}>CIKARANG, TEAM DEVELOPMENT - </span>
                    Blogpress was founded to revive the spirit of traditional college newsletters in a digital space.
                    We wanted to build something familiar yet fresh, a place where important updates, student voices, and campus stories can live together.
                    By using a blog format, we combine the depth and structure of newsletters with the convenience and reach of modern web publishing.
                </p>
                <p className={fontStyles.bodyText}>
                    This platform serves as a digital bulletin board for our entire college community.
                    Whether it's academic highlights, event recaps, personal reflections, or department news, Blogpress ensures that no information gets lost.
                </p>
            </div>
            <div className="border-r-1 border-(--black)"></div>
            <div className="flex-2 flex flex-col gap-3 bg-(--light-blue)">
                <div className="flex flex-col box-border gap-2 min-h-80">
                    <div className="w-160 h-120"></div>
                </div>
            </div>
        </div>
    );
}

const Gallery = () => {
    return (
        <div className="h-full flex my-14 mx-12 flex-row box-border gap-4">
            <div className="flex-2 flex flex-row gap-3">
                <div className="w-84 h-110 bg-(--light-blue)"></div>
                <div className="w-84 h-80 bg-(--light-blue)"></div>
                <div className="w-84 h-94 bg-(--light-blue)"></div>
                <div className="w-84 h-60 bg-(--light-blue)"></div>
            </div>
        </div>
    );
}

const VisionMision = () => {
    return (
        <div className="h-fit flex my-14 pb-42 mx-12 flex-row box-border gap-4">
            <div className="flex-2 flex flex-col gap-3 bg-(--light-blue)">
                <div className="w-120 h-80"></div>
            </div>
            <div className="border-r-1 border-(--black)"></div>
            <div className="flex flex-col box-border gap-6 h-full">
                <h1 className={fontStyles.bodyTitle}>
                    Vision and Mission
                </h1>
                <div className="flex flex-row gap-4 h-full">
                    <p className={fontStyles.bodyText}>
                        <span className={`${fontStyles.bodyTextBold}`}>CIKARANG, TEAM DEVELOPMENT - </span>
                        Our vision is to be the go-to source of trustworthy, relevant, and engaging information for our college community.
                        We aim to create a lasting platform that reflects the diversity, energy, and growth happening on campus every day.
                    </p>
                    <div className="border-r-1 border-(--black)"></div>
                    <p className={fontStyles.bodyText}>
                        Our mission is to make information accessible, preserve student and staff contributions, and encourage open communication.
                        We are committed to delivering clear, well-organized content while fostering a culture of storytelling, collaboration, and shared knowledge within the academic environment.
                    </p>
                </div>
            </div>
        </div>
    );
}

const About = () => {
    return (
        <div className={baseLayout}>
            <Navbar />
            <Introduction />
            <Gallery />
            <VisionMision />
            <Footer />
        </div>
    );
}

export default About;