import { Link } from "react-router-dom";
import * as fontStyles from "../../styles/fontStyles"
import DataStateRenderer from "../components/DataStateRenderer";

const colorTextHome = "text-(--dark-blue-soft)";

const HorizontalBlogsBuilder = ({
    fetchStatus,
    blogs,
    loadingComponent,
    errorComponent,
    emptyComponent,
}) => {
    return (
        <DataStateRenderer
            fetchStatus={fetchStatus}
            listOfThings={blogs}
            LoadingComponent={loadingComponent}
            ErrorComponent={errorComponent}
            EmptyComponent={emptyComponent}
        >
            {(data) => (
                <div className="flex min-w-0 overflow-x-auto scroll-smooth snap-x snap-mandatory gap-4 px-12 scroll-px-12 pb-2 no-scrollbar box-border">
                    {data.map((blog) => (
                        <Link
                            to={`/blogs/${blog._id}`}
                            key={blog._id}
                            className="flex-shrink-0 w-[320px] snap-start flex flex-col gap-2 no-underline"
                        >
                            <div className="h-[360px] bg-gray-200">
                                {blog.image && (
                                    <img
                                    src={blog.image}
                                    alt={blog.title}
                                    className="w-full h-full object-cover"
                                    />
                                )}
                            </div>
                            <h2 className={fontStyles.cardTitle}>
                                {blog.title}
                            </h2>
                            <p className={`${fontStyles.cardBody} px-[2px]`}>
                                {blog.description}
                            </p>
                        </Link>
                    ))}
                </div>
            )}
        </DataStateRenderer>
    );
};

export default HorizontalBlogsBuilder;