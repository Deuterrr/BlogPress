import { FetchStatus } from '../constants/FetchStatus';

export default function DataStateRenderer({
    fetchStatus,
    listOfThings,
    children,
    LoadingComponent,
    ErrorComponent,
    EmptyComponent
}) {
    switch (fetchStatus) {
        case FetchStatus.LOADING:
            return <LoadingComponent />;
        case FetchStatus.CONNECTION_ERROR:
        case FetchStatus.UNKNOWN_ERROR:
            return <ErrorComponent />;
        case FetchStatus.EMPTY:
            return <EmptyComponent />;
        case FetchStatus.SUCCESS:
            return children(listOfThings || []);
        default:
            return null;
    }
}
